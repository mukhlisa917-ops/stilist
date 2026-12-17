# -*- coding: utf-8 -*-
"""
Lumière — сервер для работы приложения по Wi-Fi.

Запуск:  python server.py   (или двойной щелчок по «запуск.bat»)
Данные всех стилистов и записей хранятся в файле data/db.json —
они общие для всех телефонов и не пропадают после перезапуска.

Безопасность:
- пароли хранятся только как PBKDF2-SHA256 с солью, проверяются на сервере;
- менять данные может только вошедший стилист и только свои;
- посторонние видят лишь публичные данные мастеров и занятость времени
  (без email, паролей, имён и телефонов клиентов, кассы и расходов);
- запись создаёт сервер и сам проверяет, что время свободно.
"""
import datetime
import hashlib
import hmac
import json
import os
import re
import secrets
import shutil
import socket
import threading
import time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

PORT = 8000
ROOT = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(ROOT, 'data')
DB_FILE = os.path.join(DATA_DIR, 'db.json')
STATIC_EXT = {'.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.svg', '.ico', '.webmanifest', '.woff2'}
MAX_BODY = 8 * 1024 * 1024
LOCK = threading.Lock()

PRIVATE_STYLIST = {'email', 'pass', 'expenses', 'walkins'}          # не видны посторонним
PUBLIC_BOOKING = ('id', 'stylistId', 'date', 'time', 'duration', 'status')  # для расчёта свободных окон
PBKDF2_ITER = 200_000
TOKEN_TTL = 90 * 24 * 3600   # вход действует 90 дней
STEP = 30


# ---------------- база ----------------
def load_db():
    try:
        with open(DB_FILE, encoding='utf-8') as f:
            d = json.load(f)
        if isinstance(d.get('stylists'), list) and isinstance(d.get('bookings'), list):
            if not isinstance(d.get('tokens'), dict):
                d['tokens'] = {}
            return d
    except (OSError, ValueError):
        pass
    return {'stylists': [], 'bookings': [], 'tokens': {}}


def save_db(d):
    os.makedirs(DATA_DIR, exist_ok=True)
    tmp = DB_FILE + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False)
    os.replace(tmp, DB_FILE)


def backup_daily():
    """Раз в день сохраняет копию базы в data/backup-ГГГГ-ММ-ДД.json"""
    if os.path.exists(DB_FILE):
        dst = os.path.join(DATA_DIR, 'backup-' + time.strftime('%Y-%m-%d') + '.json')
        if not os.path.exists(dst):
            shutil.copyfile(DB_FILE, dst)


def app_version():
    """Версия приложения = время последнего изменения его файлов"""
    names = ('index.html', 'app.js', 'styles.css')
    return str(int(max(os.path.getmtime(os.path.join(ROOT, n)) for n in names)))


def new_id():
    return secrets.token_hex(6)


# ---------------- пароли ----------------
def hash_password(pw):
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac('sha256', pw.encode('utf-8'), salt, PBKDF2_ITER)
    return f'pbkdf2${PBKDF2_ITER}${salt.hex()}${dk.hex()}'


def legacy_hash(s):
    """Старый слабый хеш из прежней версии app.js — только чтобы один раз впустить и перехешировать."""
    h = 5381
    for ch in s:
        cp = ord(ch)
        if cp > 0xFFFF:
            cp = 0xD800 + ((cp - 0x10000) >> 10)
        h = ((h << 5) + h + cp) & 0xFFFFFFFF
    digits = '0123456789abcdefghijklmnopqrstuvwxyz'
    out = ''
    while True:
        h, r = divmod(h, 36)
        out = digits[r] + out
        if not h:
            return out


def check_password(st, pw):
    """Возвращает (ok, нужно_перехешировать)"""
    stored = str(st.get('pass') or '')
    if stored.startswith('pbkdf2$'):
        try:
            _, it, salt, dk = stored.split('$')
            got = hashlib.pbkdf2_hmac('sha256', pw.encode('utf-8'), bytes.fromhex(salt), int(it))
            return hmac.compare_digest(got.hex(), dk), False
        except ValueError:
            return False, False
    ok = bool(stored) and hmac.compare_digest(legacy_hash(pw), stored)
    return ok, ok


# ---------------- защита от перебора и спама ----------------
_hits = {}


def too_many(key, limit, window):
    now = time.time()
    arr = [t for t in _hits.get(key, []) if now - t < window]
    _hits[key] = arr
    return len(arr) >= limit


def hit(key):
    _hits.setdefault(key, []).append(time.time())


# ---------------- расписание (как в app.js) ----------------
def to_min(t):
    h, m = t.split(':')
    return int(h) * 60 + int(m)


def slot_is_free(d, st, date, time_s, dur):
    try:
        day = datetime.date.fromisoformat(date)
        t = to_min(time_s)
    except (ValueError, AttributeError):
        return False
    now = datetime.datetime.now()
    if day < now.date() or (day == now.date() and t <= now.hour * 60 + now.minute):
        return False
    if day > now.date() + datetime.timedelta(days=60):
        return False
    h = (st.get('hours') or {}).get(str((day.weekday() + 1) % 7))  # 0 = воскресенье, как в JS
    if not h or not h.get('on') or date in (st.get('offDays') or []):
        return False
    if t < to_min(h['from']) or t + dur > to_min(h['to']):
        return False
    busy = [(to_min(b['time']), to_min(b['time']) + int(b.get('duration') or 0))
            for b in d['bookings']
            if b.get('stylistId') == st['id'] and b.get('date') == date and b.get('status') == 'active']
    for k in st.get('blocked') or []:
        if k.startswith(date + ' '):
            bt = to_min(k[11:])
            busy.append((bt, bt + STEP))
    return not any(t < b and t + dur > a for a, b in busy)


def digits(s):
    return re.sub(r'\D', '', str(s or ''))


def default_hours():
    h = {str(i): {'on': True, 'from': '10:00', 'to': '19:00'} for i in range(1, 6)}
    h['6'] = {'on': True, 'from': '11:00', 'to': '17:00'}
    h['0'] = {'on': False, 'from': '10:00', 'to': '18:00'}
    return h


# ---------------- HTTP ----------------
class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        # браузер всегда берёт свежую версию приложения
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def fail(self, code, msg):
        return self.send_json({'error': msg}, code)

    def send_index(self):
        # подставляем версию к файлам, чтобы телефон не брал старые из кэша
        v = app_version()
        with open(os.path.join(ROOT, 'index.html'), encoding='utf-8') as f:
            html = f.read()
        html = (html.replace('href="styles.css"', f'href="styles.css?v={v}"')
                    .replace('src="app.js"', f'src="app.js?v={v}"')
                    .replace('<head>', f'<head>\n  <meta name="app-version" content="{v}">', 1))
        body = html.encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def ip(self):
        return self.client_address[0]

    def user_id(self, d):
        """id вошедшего стилиста по токену из заголовка Authorization: Bearer …"""
        auth = self.headers.get('Authorization') or ''
        if not auth.startswith('Bearer '):
            return None
        tok = d['tokens'].get(auth[7:].strip())
        if not tok or time.time() - tok.get('t', 0) > TOKEN_TTL:
            return None
        if not any(s.get('id') == tok.get('id') for s in d['stylists']):
            return None
        return tok['id']

    def read_json(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > MAX_BODY:
            return None
        try:
            obj = json.loads(self.rfile.read(n).decode('utf-8'))
        except (ValueError, UnicodeDecodeError):
            return None
        return obj if isinstance(obj, dict) else None

    # ---------- GET ----------
    def do_GET(self):
        path = self.path.split('?', 1)[0]
        if path == '/api/db':
            with LOCK:
                d = load_db()
                uid = self.user_id(d)
                out = {'stylists': [], 'bookings': []}
                for s in d['stylists']:
                    if s.get('id') == uid:
                        out['stylists'].append({k: v for k, v in s.items() if k != 'pass'})
                    else:
                        out['stylists'].append({k: v for k, v in s.items() if k not in PRIVATE_STYLIST})
                for b in d['bookings']:
                    if uid and b.get('stylistId') == uid:
                        out['bookings'].append(b)
                    else:
                        out['bookings'].append({k: b[k] for k in PUBLIC_BOOKING if k in b})
                out['me'] = uid
            return self.send_json(out)
        if path == '/api/version':
            return self.send_json({'v': app_version()})
        if path in ('/', '', '/index.html'):
            return self.send_index()
        ext = os.path.splitext(path)[1].lower()
        if path.startswith('/data') or ext not in STATIC_EXT:
            return self.send_error(404)
        return super().do_GET()

    # ---------- POST ----------
    def do_POST(self):
        path = self.path.split('?', 1)[0]
        routes = {'/api/login': self.api_login, '/api/register': self.api_register, '/api/logout': self.api_logout,
                  '/api/book': self.api_book, '/api/upsert': self.api_upsert}
        if path not in routes:
            return self.send_error(404)
        p = self.read_json()
        if p is None:
            return self.fail(400, 'Неверный запрос')
        return routes[path](p)

    def issue_token(self, d, uid):
        tok = secrets.token_urlsafe(32)
        now = time.time()
        d['tokens'] = {k: v for k, v in d['tokens'].items() if now - v.get('t', 0) < TOKEN_TTL}
        d['tokens'][tok] = {'id': uid, 't': now}
        return tok

    def api_login(self, p):
        key = 'login:' + self.ip()
        if too_many(key, 10, 15 * 60):
            return self.fail(429, 'Слишком много попыток. Подождите 15 минут')
        email = str(p.get('email') or '').strip().lower()
        pw = str(p.get('pass') or '')
        with LOCK:
            d = load_db()
            st = next((s for s in d['stylists'] if s.get('email') == email), None)
            ok, upgrade = check_password(st, pw) if st else (False, False)
            if not ok:
                hit(key)
                return self.fail(401, 'Неверный email или пароль')
            if upgrade:
                st['pass'] = hash_password(pw)
            tok = self.issue_token(d, st['id'])
            save_db(d)
        return self.send_json({'token': tok, 'id': st['id']})

    def api_register(self, p):
        key = 'reg:' + self.ip()
        if too_many(key, 5, 60 * 60):
            return self.fail(429, 'Слишком много регистраций. Попробуйте позже')
        f = {k: str(p.get(k) or '').strip() for k in ('name', 'specialty', 'email', 'phone', 'instagram', 'city', 'address')}
        f['email'] = f['email'].lower()
        pw = str(p.get('pass') or '')
        if not f['name'] or len(f['name']) > 60:
            return self.fail(400, 'Укажите имя')
        if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', f['email']) or len(f['email']) > 120:
            return self.fail(400, 'Проверьте email')
        if len(pw) < 6:
            return self.fail(400, 'Пароль — минимум 6 символов')
        if len(digits(f['phone'])) < 7:
            return self.fail(400, 'Проверьте номер телефона')
        if not f['address']:
            return self.fail(400, 'Укажите адрес')
        with LOCK:
            d = load_db()
            if any(s.get('email') == f['email'] for s in d['stylists']):
                return self.fail(409, 'Этот email уже зарегистрирован')
            st = {
                'id': new_id(), 'name': f['name'][:60], 'specialty': f['specialty'][:80], 'email': f['email'],
                'pass': hash_password(pw), 'phone': f['phone'][:25], 'instagram': f['instagram'][:60],
                'city': f['city'][:40], 'address': f['address'][:120], 'about': '', 'photo': '',
                'hue': secrets.randbelow(360), 'currency': '₸',
                'services': [{'id': new_id(), 'name': 'Женская стрижка', 'duration': 60, 'price': 2000}],
                'hours': default_hours(), 'blocked': [], 'offDays': [], 'createdAt': int(time.time() * 1000), 'demo': False,
            }
            d['stylists'].append(st)
            tok = self.issue_token(d, st['id'])
            save_db(d)
            backup_daily()
        hit(key)
        return self.send_json({'token': tok, 'id': st['id']})

    def api_logout(self, p):
        auth = self.headers.get('Authorization') or ''
        with LOCK:
            d = load_db()
            if d['tokens'].pop(auth[7:].strip(), None):
                save_db(d)
        return self.send_json({'ok': True})

    def api_book(self, p):
        key = 'book:' + self.ip()
        if too_many(key, 10, 60 * 60):
            return self.fail(429, 'Слишком много записей подряд. Попробуйте позже')
        name = str(p.get('guestName') or '').strip()[:60]
        phone = str(p.get('guestPhone') or '').strip()[:25]
        note = str(p.get('note') or '').strip()[:300]
        if not name:
            return self.fail(400, 'Укажите имя')
        if len(digits(phone)) < 7:
            return self.fail(400, 'Проверьте номер телефона')
        date, tm = str(p.get('date') or ''), str(p.get('time') or '')
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date) or not re.fullmatch(r'\d{2}:\d{2}', tm):
            return self.fail(400, 'Неверная дата или время')
        with LOCK:
            d = load_db()
            st = next((s for s in d['stylists'] if s.get('id') == p.get('stylistId')), None)
            svc = next((x for x in (st or {}).get('services', []) if x.get('id') == p.get('serviceId')), None)
            if not st or not svc:
                return self.fail(404, 'Мастер или услуга не найдены')
            dur = int(svc.get('duration') or 60)
            if not slot_is_free(d, st, date, tm, dur):
                return self.fail(409, 'Это время уже занято')
            b = {
                'id': new_id(), 'stylistId': st['id'], 'serviceId': svc['id'], 'serviceName': svc.get('name', ''),
                'price': int(float(svc.get('price') or 0)), 'duration': dur, 'date': date, 'time': tm,
                'guestName': name, 'guestPhone': phone, 'note': note, 'status': 'active',
                'createdAt': int(time.time() * 1000), 'deposit': int(float(st.get('deposit') or 0)),
            }
            d['bookings'].append(b)
            save_db(d)
            backup_daily()
        hit(key)
        return self.send_json({'booking': b})

    def api_upsert(self, p):
        with LOCK:
            d = load_db()
            uid = self.user_id(d)
            if not uid:
                return self.fail(401, 'Войдите заново')
            skipped = 0
            # свой профиль: email и пароль через этот путь поменять нельзя
            for rec in p.get('stylists') or []:
                if not isinstance(rec, dict) or rec.get('id') != uid:
                    skipped += 1
                    continue
                i = next(i for i, s in enumerate(d['stylists']) if s.get('id') == uid)
                old = d['stylists'][i]
                new = {k: v for k, v in rec.items() if k not in ('pass', 'email', 'id', 'createdAt')}
                new.update({k: old[k] for k in ('pass', 'email', 'id', 'createdAt') if k in old})
                d['stylists'][i] = new
            # свои записи: можно менять только статус и подтверждение
            index = {b.get('id'): b for b in d['bookings']}
            for rec in p.get('bookings') or []:
                b = index.get(rec.get('id')) if isinstance(rec, dict) else None
                if not b or b.get('stylistId') != uid:
                    skipped += 1
                    continue
                if rec.get('status') in ('active', 'noshow', 'cancelled'):
                    b['status'] = rec['status']
                if 'confirmed' in rec:
                    b['confirmed'] = bool(rec['confirmed'])
            save_db(d)
            backup_daily()
        return self.send_json({'ok': True, 'skipped': skipped})

    def log_message(self, *a):
        pass


def local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))
        return s.getsockname()[0]
    except OSError:
        return '127.0.0.1'
    finally:
        s.close()


if __name__ == '__main__':
    os.makedirs(DATA_DIR, exist_ok=True)
    ip = local_ip()
    print('=' * 52)
    print('  Lumière работает!')
    print(f'  Для клиентов:   http://{ip}:{PORT}')
    print(f'  Для стилистов:  http://{ip}:{PORT}/#/pro')
    print('  Не закрывайте это окно, пока пользуетесь приложением.')
    print('=' * 52, flush=True)
    ThreadingHTTPServer(('0.0.0.0', PORT), Handler).serve_forever()
