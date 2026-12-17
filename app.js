/* =========================================================
   Lumière — онлайн-запись к стилистам
   Данные хранятся в localStorage браузера.
   ========================================================= */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = s => new Date(s + 'T00:00:00');
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const todayISO = () => iso(new Date());
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const digits = s => String(s || '').replace(/\D/g, '');

const WD = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const WD_FULL = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MON_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const CURRENCIES = ['₽', 'сум', '₸', '$', '€', '₴', 'BYN', 'с'];
const DURATIONS = [30, 45, 60, 90, 120, 150, 180, 240];
const STEP = 30; // шаг сетки времени, минут

/* Вход для стилистов: адрес сайта + #/pro (или «Я стилист» на стартовом экране) */

/** номер для WhatsApp: только цифры, казахстанская 8 → 7 */
const waNumber = p => { let d = digits(p); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); return d; };
const depositOf = st => Number(st.deposit) || 0;
const tenge = n => `${Number(n).toLocaleString('ru-RU')} ₸`;
const money = (n, cur = '₽') => `${Number(n || 0).toLocaleString('ru-RU')} ${cur}`;
const durText = m => m < 60 ? `${m} мин` : (m % 60 ? `${Math.floor(m / 60)} ч ${m % 60} мин` : `${m / 60} ч`);
const dateLong = s => { const d = parseDate(s); return `${d.getDate()} ${MON[d.getMonth()]}, ${WD_FULL[d.getDay()].toLowerCase()}`; };
const dateRel = s => {
  const t = todayISO(), tm = iso(addDays(new Date(), 1));
  if (s === t) return 'Сегодня'; if (s === tm) return 'Завтра';
  const d = parseDate(s); return `${d.getDate()} ${MON[d.getMonth()]}`;
};
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const igHandle = s => String(s || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/\/.*$/, '');
const hash = s => { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0; return h.toString(36); };

const I = {
  pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  phone: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  ig: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  trash: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  user: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  scissors: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1 20 20M8.1 15.9 20 4"/></svg>',
  arrow: '→',
  wa: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z"/></svg>',
  tBook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h3M8 17h6"/></svg>',
  tMoney: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  tCash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12.5" rx="2.5"/><circle cx="12" cy="12.25" r="2.6"/><path d="M6 9.5v.01M18 15v.01"/></svg>',
  tClock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  tTag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8.5" cy="8.5" r="1.4"/></svg>',
  tUser: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  eye: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  page: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17a4 4 0 0 1 8 0"/></svg>',
  link: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>',
  out: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10"/></svg>',
};

/* ---------------- DATA ---------------- */
const DB_KEY = 'lumiere_db_v1';
const SES_KEY = 'lumiere_session_v1';

const defaultHours = () => ({
  0: { on: false, from: '10:00', to: '18:00' },
  1: { on: true, from: '10:00', to: '19:00' },
  2: { on: true, from: '10:00', to: '19:00' },
  3: { on: true, from: '10:00', to: '19:00' },
  4: { on: true, from: '10:00', to: '19:00' },
  5: { on: true, from: '10:00', to: '19:00' },
  6: { on: true, from: '11:00', to: '17:00' },
});

function loadDB() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(DB_KEY)); } catch { }
  if (!d || !Array.isArray(d.stylists)) d = { stylists: [], bookings: [] };
  // удаляем демо-стилистов и их записи, если они остались с прошлой версии
  const demoIds = new Set(d.stylists.filter(s => s.demo).map(s => s.id));
  if (demoIds.size) {
    d.stylists = d.stylists.filter(s => !demoIds.has(s.id));
    d.bookings = (d.bookings || []).filter(b => !demoIds.has(b.stylistId));
    localStorage.setItem(DB_KEY, JSON.stringify(d));
  }
  d.bookings ||= [];
  return d;
}
let db = loadDB();

/* ---------------- СИНХРОНИЗАЦИЯ С СЕРВЕРОМ ----------------
   Когда сайт открыт через server.py (по Wi-Fi), все данные хранятся
   на компьютере в data/db.json и общие для всех телефонов. */
const API = location.protocol.startsWith('http') ? '/api' : null;
const KINDS = ['stylists', 'bookings'];
let synced = new Map();          // что уже есть на сервере: 'kind:id' -> JSON
let pushing = Promise.resolve();
let online = true;
const recKey = (k, r) => k + ':' + r.id;
const authHeaders = (json = false) => {
  const h = json ? { 'Content-Type': 'application/json' } : {};
  if (session?.token) h.Authorization = 'Bearer ' + session.token;
  return h;
};
/** сервер не принял токен — просим войти заново */
function sessionExpired() {
  if (!session?.token) return;
  setSession(null);
  toast('Войдите в кабинет заново');
  if (location.hash.startsWith('#/cabinet')) location.hash = '#/pro';
}
function snapshot() {
  synced = new Map();
  KINDS.forEach(k => db[k].forEach(r => synced.set(recKey(k, r), JSON.stringify(r))));
}
function changedRecords() {
  const out = { stylists: [], bookings: [] }; let n = 0;
  KINDS.forEach(k => db[k].forEach(r => { if (synced.get(recKey(k, r)) !== JSON.stringify(r)) { out[k].push(r); n++; } }));
  return n ? out : null;
}
function setOnline(v) {
  if (v === online) return;
  online = v;
  toast(v ? 'Связь с сервером восстановлена' : 'Нет связи с сервером — проверьте Wi-Fi и что компьютер включён');
}
function pushChanges() {
  if (!API) return pushing;
  const ch = changedRecords(); if (!ch) return pushing;
  KINDS.forEach(k => ch[k].forEach(r => synced.set(recKey(k, r), JSON.stringify(r))));
  pushing = pushing.then(() => fetch(API + '/upsert', { method: 'POST', headers: authHeaders(true), body: JSON.stringify(ch) })
    .then(r => { if (r.status === 401) { sessionExpired(); return; } if (!r.ok) throw new Error(r.status); setOnline(true); })
    .catch(() => { KINDS.forEach(k => ch[k].forEach(r => synced.delete(recKey(k, r)))); setOnline(false); }));
  return pushing;
}
/** Загружает свежие данные с сервера. Возвращает true, если что-то изменилось. */
async function pull(first = false) {
  if (!API) return false;
  await pushing;
  try {
    const r = await fetch(API + '/db', { cache: 'no-store', headers: authHeaders() });
    if (!r.ok) throw new Error(r.status);
    const server = await r.json();
    setOnline(true);
    server.stylists ||= []; server.bookings ||= [];
    let pending = changedRecords();
    // при первом открытии главная — база на сервере, старые данные браузера не отправляем
    if (first) pending = null;
    if (session?.token && server.me !== session.id) { sessionExpired(); }
    const before = JSON.stringify(db);
    if (pending) pending = JSON.parse(JSON.stringify(pending)); // копия несохранённых правок
    // обновляем объекты на месте, чтобы открытые экраны не потеряли ссылки на них
    const assignInPlace = (ex, rec) => { Object.keys(ex).forEach(key => delete ex[key]); return Object.assign(ex, rec); };
    KINDS.forEach(k => {
      const mine = new Map(db[k].map(x => [x.id, x]));
      db[k] = server[k].map(rec => mine.has(rec.id) ? assignInPlace(mine.get(rec.id), rec) : rec);
    });
    snapshot();
    if (pending) KINDS.forEach(k => pending[k].forEach(rec => {
      const ex = db[k].find(x => x.id === rec.id);
      if (ex) assignInPlace(ex, rec); else db[k].push(rec);
    }));
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { }
    pushChanges();
    return JSON.stringify(db) !== before;
  } catch { setOnline(false); return false; }
}

function save() {
  let ok = true;
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  catch { if (!API) { toast('Не хватает памяти браузера — попробуйте фото меньшего размера'); ok = false; } }
  if (ok) pushChanges();
  return ok;
}
let session = null;
try { session = JSON.parse(localStorage.getItem(SES_KEY) || 'null'); } catch { }
function setSession(s) {
  session = s;
  s ? localStorage.setItem(SES_KEY, JSON.stringify(s)) : localStorage.removeItem(SES_KEY);
  renderNav();
}
const me = () => session?.role === 'stylist' && (!API || session.token) ? db.stylists.find(s => s.id === session.id) : null;
const getStylist = id => db.stylists.find(s => s.id === id);

/* ---------------- SCHEDULE LOGIC ---------------- */
function isDayOff(st, date) {
  const h = st.hours[parseDate(date).getDay()];
  return !h || !h.on || (st.offDays || []).includes(date);
}
function busyIntervals(st, date, ignoreId) {
  const out = db.bookings
    .filter(b => b.stylistId === st.id && b.date === date && b.status === 'active' && b.id !== ignoreId)
    .map(b => [toMin(b.time), toMin(b.time) + Number(b.duration)]);
  (st.blocked || []).filter(k => k.startsWith(date + ' ')).forEach(k => {
    const t = toMin(k.slice(11)); out.push([t, t + STEP]);
  });
  return out;
}
/** Все слоты дня для услуги длительностью dur. past — прошло, free — можно записаться */
function slotsFor(st, date, dur) {
  if (isDayOff(st, date)) return [];
  const h = st.hours[parseDate(date).getDay()];
  const from = toMin(h.from), to = toMin(h.to);
  const busy = busyIntervals(st, date);
  const now = new Date(), isToday = date === iso(now), nowMin = now.getHours() * 60 + now.getMinutes();
  const out = [];
  for (let t = from; t + dur <= to; t += STEP) {
    const past = isToday && t <= nowMin;
    const free = !past && !busy.some(([a, b]) => t < b && t + dur > a);
    out.push({ time: toTime(t), free, past });
  }
  return out;
}
function minDuration(st) { return st.services.length ? Math.min(...st.services.map(s => +s.duration)) : 60; }
function nextFree(st) {
  if (!st.services.length) return null;
  const dur = minDuration(st);
  for (let i = 0; i < 21; i++) {
    const d = iso(addDays(new Date(), i));
    const s = slotsFor(st, d, dur).find(x => x.free);
    if (s) return { date: d, time: s.time };
  }
  return null;
}
function minPrice(st) { return st.services.length ? Math.min(...st.services.map(s => +s.price)) : null; }

/* ---------------- UI HELPERS ---------------- */
const app = $('#app');
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800);
}
function openModal(html) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="overlay"><div class="sheet"><button class="close" data-close aria-label="Закрыть">${I.x}</button>${html}</div></div>`;
  document.body.style.overflow = 'hidden';
  const ov = $('.overlay', root);
  ov.addEventListener('mousedown', e => { if (e.target === ov || e.target.closest('[data-close]')) closeModal(); });
  setTimeout(() => $('input', root)?.focus(), 60);
  return $('.sheet', root);
}
function closeModal() { $('#modal-root').innerHTML = ''; document.body.style.overflow = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

const avatar = (st, size = '') => st.photo
  ? `<div class="ava ${size}"><img src="${esc(st.photo)}" alt="${esc(st.name)}"></div>`
  : `<div class="ava ${size}" style="--h:${Number(st.hue) || 25}">${esc(initials(st.name))}</div>`;

const mapsUrl = st => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([st.city, st.address].filter(Boolean).join(', '))}`;

function contactChips(st) {
  const ig = igHandle(st.instagram);
  return `
    ${st.address ? `<a class="chip" href="${mapsUrl(st)}" target="_blank" rel="noopener">${I.pin}${esc([st.city, st.address].filter(Boolean).join(', '))}</a>` : ''}
    ${st.phone ? `<a class="chip" href="tel:${esc(digits(st.phone) ? '+' + digits(st.phone) : '')}">${I.phone}${esc(st.phone)}</a>` : ''}
    ${ig ? `<a class="chip" href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener">${I.ig}@${esc(ig)}</a>` : ''}`;
}

function readPhoto(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = 360, c = document.createElement('canvas'); c.width = c.height = s;
        const k = Math.max(s / img.width, s / img.height), w = img.width * k, h = img.height * k;
        c.getContext('2d').drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
        res(c.toDataURL('image/jpeg', .82));
      };
      img.onerror = rej; img.src = r.result;
    };
    r.onerror = rej; r.readAsDataURL(file);
  });
}

function downloadICS(b, st) {
  const dt = (date, min) => date.replace(/-/g, '') + 'T' + toTime(min).replace(':', '') + '00';
  const start = toMin(b.time);
  const clean = s => String(s || '').replace(/[,;\\]/g, ' ').replace(/\n/g, ' ');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lumiere//RU', 'BEGIN:VEVENT',
    `UID:${b.id}@lumiere`, `DTSTAMP:${dt(todayISO(), 0)}`,
    `DTSTART:${dt(b.date, start)}`, `DTEND:${dt(b.date, start + Number(b.duration))}`,
    `SUMMARY:${clean(b.serviceName)} — ${clean(st.name)}`,
    `LOCATION:${clean([st.city, st.address].filter(Boolean).join(' '))}`,
    `DESCRIPTION:Телефон стилиста: ${clean(st.phone)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Скоро запись', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'zapis.ics'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------------- THEME: день / ночь ---------------- */
const THEME_KEY = 'lumiere_theme';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isNight = () => document.documentElement.dataset.theme === 'dark';
function applyTheme(t, animate) {
  const root = document.documentElement;
  if (animate) { root.classList.add('theme-anim'); setTimeout(() => root.classList.remove('theme-anim'), 700); }
  root.dataset.theme = t;
  localStorage.setItem(THEME_KEY, t);
  $('meta[name=theme-color]').content = t === 'dark' ? '#0c0b10' : '#fcf6f3';
  const b = $('#theme-btn');
  b.innerHTML = t === 'dark'
    ? '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>'
    : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  b.title = b.ariaLabel = t === 'dark' ? 'Дневная тема' : 'Ночная тема';
}
function makeStars() {
  const box = $('.stars'); if (!box || box.childElementCount) return;
  const n = innerWidth < 600 ? 45 : 90; let h = '';
  for (let i = 0; i < n; i++) {
    const big = Math.random() < .14;
    h += `<i class="${big ? 'big' : ''}" style="left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 100).toFixed(2)}%;--d:${(2 + Math.random() * 4).toFixed(2)}s;--delay:-${(Math.random() * 6).toFixed(2)}s;--s:${(big ? 9 + Math.random() * 6 : 1.5 + Math.random() * 2).toFixed(1)}px"></i>`;
  }
  box.innerHTML = h;
}
function sparkle(x, y) {
  if (reduceMotion) return;
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('span'); s.className = isNight() ? 'spark' : 'spark day';
    const a = (Math.PI * 2 * i) / 10 + Math.random() * .5, r = 26 + Math.random() * 34;
    s.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px;--s:${3 + Math.random() * 4}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 800);
  }
}
document.addEventListener('pointerdown', e => {
  if (e.target.closest('button, a, .card, .date, .time, .service, .cell')) sparkle(e.clientX, e.clientY);
});
$('#theme-btn').onclick = () => {
  applyTheme(isNight() ? 'light' : 'dark', true);
  const r = $('#theme-btn').getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 2);
};
makeStars();
applyTheme(document.documentElement.dataset.theme || 'light');

/* ---------------- NAV ---------------- */
function renderNav() {
  const n = $('#nav-links');
  const st = me();
  const inCab = location.hash.startsWith('#/cabinet');
  document.body.classList.toggle('in-cab', inCab);
  if (st) n.innerHTML = inCab ? ''
    : `<span class="nav-note">Вы смотрите как клиент</span><a class="nav-link dark" href="#/cabinet">← Кабинет</a>`;
  else n.innerHTML = '';
}
window.addEventListener('scroll', () => $('.nav').classList.toggle('scrolled', scrollY > 8), { passive: true });

/* ---------------- ROUTER ---------------- */
function route(scroll = true, soft = false) {
  const parts = (location.hash.slice(1) || '/').split('/').filter(Boolean);
  closeModal();
  app.onclick = app.oninput = app.onchange = app.onsubmit = null;
  if (!soft) { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); }
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  const [p, a] = parts;
  renderNav();
  if (!p) return (!me() && !localStorage.getItem(ROLE_KEY)) ? Welcome() : Home();
  if (p === 'start') return Welcome();
  if (p === 's') return StylistPage(a);
  if (p === 'pro') return StylistAuth();
  if (p === 'cabinet') return Cabinet(a || 'bookings');
  location.hash = '#/';
}
window.addEventListener('hashchange', () => route());
window.addEventListener('storage', e => { if (e.key === DB_KEY && !API) { db = loadDB(); route(false); } });

/* автообновление: новые записи и стилисты появляются сами */
function softRefresh() {
  if ($('#modal-root').childElementCount) return;
  if (expFormOpen && location.hash.includes('income')) return;
  if (kassaDirty && location.hash.includes('kassa')) return;
  const a = document.activeElement;
  if (a && a.matches('input, textarea, select')) return;
  const h = location.hash;
  if (/^#\/(auth|pro)|^#\/cabinet\/(services|profile)/.test(h)) return;
  if (session?.role === 'stylist' && !me()) { setSession(null); }
  renderNav();
  route(false, true);
}
/* автообновление самого приложения: если файлы на компьютере изменились — телефон перезагрузит страницу */
const APP_VERSION = document.querySelector('meta[name=app-version]')?.content;
async function checkAppVersion() {
  if (!API || !APP_VERSION) return;
  try {
    const r = await fetch(API + '/version', { cache: 'no-store' });
    const { v } = await r.json();
    if (v && v !== APP_VERSION) {
      const a = document.activeElement;
      if ($('#modal-root').childElementCount || (a && a.matches('input, textarea, select'))) return; // не мешаем, пока человек что-то вводит
      location.reload();
    }
  } catch { }
}
if (API) {
  setInterval(async () => { if (!document.hidden && await pull()) softRefresh(); checkAppVersion(); }, 5000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkAppVersion(); });
  document.addEventListener('visibilitychange', async () => { if (!document.hidden && await pull()) softRefresh(); });
}

/* =========================================================
   HOME
   ========================================================= */
let homeQuery = '';
function Home() {
  const total = db.stylists.length;
  app.innerHTML = `
  <section class="hero">
    <div>
      <p class="eyebrow">Онлайн-запись к стилисту</p>
      <h1>Красота,<br><em>в которую</em><br>легко попасть</h1>
      <p class="lead">Выберите мастера, услугу и свободное окно — запись займёт меньше минуты. Без звонков, переписок и ожидания ответа.</p>
      <div class="hero-cta">
        <button class="btn btn-dark" data-go-list>Найти стилиста ${I.arrow}</button>
      </div>
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="monogram">L</div>
      <div class="float f1"><span class="muted small-text"><span class="dot-live"></span>Онлайн-запись</span><b>24 / 7</b></div>
      <div class="float f2"><span class="muted small-text">Стилистов на платформе</span><b>${total}</b></div>
    </div>
  </section>

  <section class="steps">
    <div class="step"><div class="num">i.</div><h4>Выберите мастера</h4><p>Портфолио в Instagram, адрес и цены — сразу на странице.</p></div>
    <div class="step"><div class="num">ii.</div><h4>Найдите окно</h4><p>Видно только реально свободное время — ничего не нужно уточнять.</p></div>
    <div class="step"><div class="num">iii.</div><h4>Приходите</h4><p>Время, адрес и напоминание сохранятся в вашем календаре.</p></div>
  </section>

  <section class="section" id="list">
    <div class="wrap">
      <div class="section-head">
        <div><p class="eyebrow">Мастера</p><h2>Наши <em>стилисты</em></h2></div>
        <input class="search" id="q" placeholder="Имя, город или услуга" value="${esc(homeQuery)}" autocomplete="off">
      </div>
      <div class="grid" id="grid"></div>
    </div>
  </section>`;
  renderGrid();
  app.oninput = e => { if (e.target.id === 'q') { homeQuery = e.target.value; renderGrid(); } };
  app.onclick = e => { if (e.target.closest('[data-go-list]')) $('#list').scrollIntoView({ behavior: 'smooth' }); };
}
function renderGrid() {
  const q = homeQuery.trim().toLowerCase();
  const list = db.stylists.filter(st => !q || [st.name, st.city, st.address, st.specialty, ...st.services.map(s => s.name)].join(' ').toLowerCase().includes(q))
;
  const g = $('#grid');
  if (!db.stylists.length) {
    g.innerHTML = `<div class="empty" style="grid-column:1/-1">
      <div class="serif">Скоро здесь появятся мастера</div>
      <p>Загляните чуть позже — мы готовим для вас лучших стилистов.</p></div>`;
    return;
  }
  if (!list.length) { g.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="serif">Никого не нашли</div>Попробуйте другой запрос</div>`; return; }
  g.innerHTML = list.map(st => {
    const nf = nextFree(st), mp = minPrice(st);
    return `
    <a class="card" href="#/s/${st.id}">
      <div class="card-top">${avatar(st)}<div><h3>${esc(st.name)}</h3><div class="spec">${esc(st.specialty || 'Стилист')}</div></div></div>
      <div class="meta">
        ${st.address ? `<div>${I.pin}<span>${esc([st.city, st.address].filter(Boolean).join(', '))}</span></div>` : ''}
        ${st.phone ? `<div>${I.phone}<span>${esc(st.phone)}</span></div>` : ''}
        ${igHandle(st.instagram) ? `<div>${I.ig}<span>@${esc(igHandle(st.instagram))}</span></div>` : ''}
      </div>
      <div class="card-bottom">
        <div class="price-from">${mp != null ? `<small>от</small>${esc(money(mp, st.currency))}` : '<small>цены скоро</small>'}</div>
        <span class="next-slot">${nf ? `${dateRel(nf.date)}, ${nf.time}` : 'Нет окон'}</span>
      </div>
    </a>`;
  }).join('');
}

/* =========================================================
   STYLIST PAGE + BOOKING
   ========================================================= */
let bk = {};
function StylistPage(id) {
  const st = getStylist(id);
  if (!st) { app.innerHTML = `<div class="wrap section"><div class="empty"><div class="serif">Стилист не найден</div><a class="link-btn" href="#/">На главную</a></div></div>`; return; }
  if (bk.stylistId !== id) bk = { stylistId: id, serviceId: null, date: null, time: null };
  if (bk.serviceId && !st.services.find(s => s.id === bk.serviceId)) bk.serviceId = null;
  const own = me()?.id === st.id;

  app.innerHTML = `
  <div class="wrap">
    <section class="profile">
      ${avatar(st, 'lg')}
      <div>
        <h1>${esc(st.name)}</h1>
        <div class="spec">${esc(st.specialty || 'Стилист')}</div>
        ${st.about ? `<p class="about">${esc(st.about)}</p>` : ''}
        <div class="contacts">${contactChips(st)}
          ${own ? `<a class="chip" href="#/cabinet" style="background:var(--ink);color:var(--bg);border-color:var(--ink)">Редактировать</a>` : ''}
        </div>
      </div>
    </section>
    <div class="booking">
      <div id="bk-steps"></div>
      <aside class="summary" id="summary"></aside>
    </div>
  </div>
  <div class="mobile-bar" id="mbar"></div>`;
  renderBooking(st);

  app.onclick = e => {
    const s = e.target.closest('[data-svc]'), d = e.target.closest('[data-date]'), t = e.target.closest('[data-time]');
    if (s) { bk.serviceId = s.dataset.svc; bk.time = null; if (!bk.date) bk.date = firstDateWithSlots(st); renderBooking(st); setTimeout(() => $('#step-date')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60); }
    else if (d) { bk.date = d.dataset.date; bk.time = null; renderBooking(st); }
    else if (t && !t.disabled) { bk.time = t.dataset.time; renderBooking(st); }
    else if (e.target.closest('[data-book]')) openBookingForm(st);
  };
}
function firstDateWithSlots(st) {
  const svc = st.services.find(s => s.id === bk.serviceId); const dur = svc ? +svc.duration : 60;
  for (let i = 0; i < 30; i++) { const d = iso(addDays(new Date(), i)); if (slotsFor(st, d, dur).some(x => x.free)) return d; }
  return todayISO();
}
function renderBooking(st) {
  const svc = st.services.find(s => s.id === bk.serviceId);
  const cur = st.currency;
  const dates = Array.from({ length: 30 }, (_, i) => iso(addDays(new Date(), i)));
  const dur = svc ? +svc.duration : minDuration(st);

  let html = `
    <div class="block">
      <div class="block-title"><span class="n">01</span><h3>Услуга</h3></div>
      ${st.services.length ? `<div class="services">${st.services.map(s => `
        <button class="service ${s.id === bk.serviceId ? 'on' : ''}" data-svc="${s.id}">
          <div><div class="s-name">${esc(s.name)}</div><div class="muted small-text">${durText(+s.duration)}</div></div>
          <div class="s-price">${esc(money(s.price, cur))}</div>
        </button>`).join('')}</div>` : `<div class="hint">Стилист ещё не добавил услуги.</div>`}
    </div>`;

  if (svc) {
    html += `
    <div class="block" id="step-date">
      <div class="block-title"><span class="n">02</span><h3>Дата</h3></div>
      <div class="dates">${dates.map(d => {
        const dt = parseDate(d), off = isDayOff(st, d), has = !off && slotsFor(st, d, dur).some(x => x.free);
        return `<button class="date ${d === bk.date ? 'on' : ''} ${!has ? 'off' : ''}" data-date="${d}">
          <div class="wd">${d === todayISO() ? 'Сег' : WD[dt.getDay()]}</div><div class="d">${dt.getDate()}</div><div class="m">${MON_SHORT[dt.getMonth()]}</div>
          <div class="dot ${has ? '' : 'none'}"></div></button>`;
      }).join('')}</div>
    </div>`;
    if (bk.date) {
      const slots = slotsFor(st, bk.date, dur).filter(s => !s.past);
      html += `
      <div class="block">
        <div class="block-title"><span class="n">03</span><h3>Время</h3><span class="muted small-text">${esc(dateLong(bk.date))}</span></div>
        ${isDayOff(st, bk.date) ? `<div class="hint">В этот день стилист не работает. Выберите другую дату.</div>`
          : !slots.some(s => s.free) ? `<div class="hint">На этот день все окна заняты. Попробуйте другую дату — свободные отмечены точкой.</div>`
          : `<div class="times">${slots.map(s => `<button class="time ${s.time === bk.time ? 'on' : ''}" data-time="${s.time}" ${s.free ? '' : 'disabled'}>${s.time}</button>`).join('')}</div>`}
      </div>`;
    }
  }
  $('#bk-steps').innerHTML = html;
  $('.date.on')?.scrollIntoView({ block: 'nearest', inline: 'center' });

  const ready = svc && bk.date && bk.time;
  const endT = ready ? toTime(toMin(bk.time) + +svc.duration) : '';
  $('#summary').innerHTML = `
    <h4>Ваша запись</h4>
    <div class="sum-row"><span>Мастер</span><span>${esc(st.name)}</span></div>
    <div class="sum-row"><span>Услуга</span><span>${svc ? esc(svc.name) : '—'}</span></div>
    <div class="sum-row"><span>Дата</span><span>${bk.date && svc ? esc(dateRel(bk.date)) : '—'}</span></div>
    <div class="sum-row"><span>Время</span><span>${ready ? `${bk.time} – ${endT}` : '—'}</span></div>
    <div class="sum-total"><span class="muted">Итого</span><b>${svc ? esc(money(svc.price, cur)) : '—'}</b></div>
    <button class="btn btn-dark btn-block" data-book ${ready ? '' : 'disabled'}>Записаться</button>
    <p class="muted small-text" style="margin-top:14px;text-align:center">${depositOf(st) ? `Предоплата для брони — ${tenge(depositOf(st))} на Kaspi` : 'Оплата у мастера после визита'}</p>`;

  const mb = $('#mbar');
  mb.classList.toggle('show', !!ready);
  mb.innerHTML = ready ? `<div class="mb-info"><b>${esc(money(svc.price, cur))}</b>${esc(dateRel(bk.date))}, ${bk.time}</div><button class="btn" data-book>Записаться</button>` : '';}

function openBookingForm(st) {
  const svc = st.services.find(s => s.id === bk.serviceId);
  if (!svc || !bk.date || !bk.time) return;
  const g = session?.role === 'guest' ? session : (JSON.parse(localStorage.getItem('lumiere_last_guest') || 'null') || {});
  const sheet = openModal(`
    <p class="eyebrow">${esc(dateLong(bk.date))} · ${bk.time}</p>
    <h3 style="margin-top:8px">Почти готово</h3>
    <p class="muted small-text" style="margin-bottom:22px">${esc(svc.name)} у ${esc(st.name)} — ${esc(money(svc.price, st.currency))}${depositOf(st) ? `<br>Для брони нужна предоплата <b>${tenge(depositOf(st))}</b> на Kaspi` : ''}</p>
    <form class="form" id="bf">
      <div class="field"><label>Ваше имя</label><input class="input" name="name" required maxlength="60" value="${esc(g.name || '')}" autocomplete="name"></div>
      <div class="field"><label>Телефон</label><input class="input" name="phone" type="tel" required maxlength="25" value="${esc(g.phone || '')}" placeholder="+7 7__ ___ __ __" autocomplete="tel"></div>
      <div class="field"><label>Пожелания (необязательно)</label><textarea class="input" name="note" maxlength="300" placeholder="Например: длина до плеч, хочу оттенок теплее"></textarea></div>
      <div class="err" id="berr"></div>
      <button class="btn btn-dark btn-block">Подтвердить запись</button>
    </form>`);
  $('#bf', sheet).onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (digits(f.phone).length < 7) { $('#berr').textContent = 'Проверьте номер телефона'; return; }
    const btn = e.target.querySelector('button'); btn.disabled = true;
    const taken = async () => {
      if (API) await pull(); else db = loadDB();
      closeModal(); toast('Это время только что заняли — выберите другое'); bk.time = null; renderBooking(getStylist(st.id));
    };
    let b;
    if (API) {
      // запись создаёт сервер: он же проверяет, что время свободно
      let r, res = {};
      try {
        r = await fetch(API + '/book', { method: 'POST', headers: authHeaders(true), body: JSON.stringify({
          stylistId: st.id, serviceId: svc.id, date: bk.date, time: bk.time,
          guestName: f.name.trim(), guestPhone: f.phone.trim(), note: f.note.trim() }) });
        res = await r.json().catch(() => ({}));
      } catch { btn.disabled = false; $('#berr').textContent = 'Нет связи с сервером — попробуйте ещё раз'; return; }
      btn.disabled = false;
      if (r.status === 409) return taken();
      if (!r.ok || !res.booking) { $('#berr').textContent = res.error || 'Не удалось записаться — попробуйте ещё раз'; return; }
      b = res.booking;
      db.bookings.push(b); synced.set(recKey('bookings', b), JSON.stringify(b));
      try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch { }
    } else {
      db = loadDB(); btn.disabled = false;
      const fr = getStylist(st.id);
      if (!slotsFor(fr, bk.date, +svc.duration).find(s => s.time === bk.time)?.free) return taken();
      b = {
        id: uid(), stylistId: st.id, serviceId: svc.id, serviceName: svc.name, price: +svc.price, duration: +svc.duration,
        date: bk.date, time: bk.time, guestName: f.name.trim(), guestPhone: f.phone.trim(), note: f.note.trim(),
        status: 'active', createdAt: Date.now(), deposit: depositOf(fr),
      };
      db.bookings.push(b); save();
    }
    const fresh = getStylist(st.id);
    localStorage.setItem('lumiere_last_guest', JSON.stringify({ name: b.guestName, phone: b.guestPhone }));
    bk.time = null;
    renderBooking(fresh);
    showSuccess(b, fresh);
  };
}

function showSuccess(b, st) {
  const dep = b.deposit || 0;
  const kaspiNum = st.kaspi || st.phone || '';
  const wa = waNumber(st.whatsapp || st.phone);
  const sheet = openModal(`
    <div class="success-ic">${I.check}</div>
    <h3>${dep ? 'Осталось оплатить бронь' : 'Заявка отправлена'}</h3>
    <p class="muted">${dep
      ? `Чтобы забронировать время, переведите предоплату на Kaspi и нажмите «Готово» — сообщение уйдёт мастеру в WhatsApp.`
      : `Нажмите «Готово» — мастеру уйдёт сообщение в WhatsApp о вашей записи.`}</p>
    ${dep ? `
    <div class="kaspi">
      <div class="kaspi-head"><span class="kaspi-logo">Kaspi</span><b>${tenge(dep)}</b></div>
      <div class="kaspi-row"><span>Перевод на номер</span><b>${esc(kaspiNum)}</b></div>
      ${st.kaspiName ? `<div class="kaspi-row"><span>Получатель</span><b>${esc(st.kaspiName)}</b></div>` : ''}
      <div class="kaspi-btns ${st.kaspiLink ? '' : 'one'}">
        <button class="btn btn-ghost btn-sm" id="kcopy">Скопировать номер</button>
        ${st.kaspiLink ? `<a class="btn btn-kaspi btn-sm" href="${esc(st.kaspiLink)}" target="_blank" rel="noopener">Оплатить в Kaspi</a>` : ''}
      </div>
      ${st.kaspiLink ? '' : '<p class="kaspi-note">Kaspi → Переводы → По номеру телефона</p>'}
      <p class="kaspi-note">Остаток (${esc(money(b.price - dep, st.currency))}) — у мастера после визита</p>
    </div>` : ''}
    <div class="ticket">
      <div class="sum-row"><span>Когда</span><span>${esc(dateLong(b.date))}<br>${b.time} – ${toTime(toMin(b.time) + b.duration)}</span></div>
      <div class="sum-row"><span>Услуга</span><span>${esc(b.serviceName)}</span></div>
      <div class="sum-row"><span>Мастер</span><span>${esc(st.name)}</span></div>
      <div class="sum-row"><span>Адрес</span><span>${st.address ? `<a href="${mapsUrl(st)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc([st.city, st.address].filter(Boolean).join(', '))}</a>` : '—'}</span></div>
      <div class="sum-row"><span>Стоимость</span><span>${esc(money(b.price, st.currency))}</span></div>
    </div>
    <button class="btn btn-wa btn-block" id="done">${I.wa} Готово — написать в WhatsApp</button>`);

  $('#kcopy', sheet)?.addEventListener('click', () => {
    const num = kaspiNum.trim();
    (navigator.clipboard ? navigator.clipboard.writeText(num) : Promise.reject())
      .then(() => toast('Номер скопирован'), () => prompt('Номер Kaspi:', num));
  });
  $('#done', sheet).onclick = () => {
    const lines = [
      `Здравствуйте, ${st.name}! Я записалась через Lumière ✨`,
      `Услуга: ${b.serviceName}`,
      `Дата: ${dateLong(b.date)}, ${b.time}`,
      `Имя: ${b.guestName}`,
      `Телефон: ${b.guestPhone}`,
      b.note ? `Пожелания: ${b.note}` : '',
      dep ? `Предоплата ${tenge(dep)} отправлена на Kaspi.` : '',
    ].filter(Boolean);
    closeModal();
    if (!wa) { toast('У мастера не указан номер WhatsApp'); return; }
    location.href = `https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`;
  };
}

/* =========================================================
   AUTH
   ========================================================= */
const ROLE_KEY = 'lumiere_role';
function Welcome() {
  app.innerHTML = `
  <div class="wrap welcome">
    <p class="eyebrow">Добро пожаловать в</p>
    <h1 class="welcome-logo">Lumière<span>.</span></h1>
    <p class="lead">Онлайн-запись к стилистам. Кто вы?</p>
    <div class="roles">
      <button class="role" data-role="client">
        <div class="ic">${I.user}</div><h3>Я клиент</h3>
        <p>Выбрать мастера, посмотреть цены и свободное время, записаться онлайн.</p>
        <span class="go">Записаться ${I.arrow}</span>
      </button>
      <button class="role dark" data-role="stylist">
        <div class="ic">${I.scissors}</div><h3>Я стилист</h3>
        <p>Кабинет: записи клиентов, доход, расписание, услуги и цены.</p>
        <span class="go">Войти в кабинет ${I.arrow}</span>
      </button>
    </div>
  </div>`;
  app.onclick = e => {
    const r = e.target.closest('[data-role]'); if (!r) return;
    localStorage.setItem(ROLE_KEY, r.dataset.role);
    location.hash = r.dataset.role === 'client' ? '#/' : (me() ? '#/cabinet' : '#/pro');
  };
}

/* ---------- вход стилиста: только по ссылке #/pro ---------- */
function StylistAuth() {
  if (session && session.role !== 'stylist') setSession(null);
  if (me()) { location.hash = '#/cabinet'; return; }
  let mode = 'login';
  const draw = () => {
    app.innerHTML = `
    <div class="wrap auth narrow">
      <p class="eyebrow">Для стилистов</p>
      <h2>${mode === 'login' ? 'С <em>возвращением</em>' : 'Ваш <em>кабинет</em>'}</h2>
      <div class="tabs"><button class="tab ${mode === 'login' ? 'on' : ''}" data-mode="login">Вход</button><button class="tab ${mode === 'reg' ? 'on' : ''}" data-mode="reg">Регистрация</button></div>
      <form class="form" id="sf">
        ${mode === 'reg' ? `
          <div class="field"><label>Имя и фамилия</label><input class="input" name="name" required maxlength="60"></div>
          <div class="field"><label>Специализация</label><input class="input" name="specialty" maxlength="80" placeholder="Колорист, стрижки, укладки…"></div>` : ''}
        <div class="field"><label>Email</label><input class="input" name="email" type="email" required autocomplete="email"></div>
        <div class="field"><label>Пароль</label><input class="input" name="pass" type="password" required minlength="6" autocomplete="${mode === 'reg' ? 'new-password' : 'current-password'}"></div>
        ${mode === 'reg' ? `
          <div class="row2">
            <div class="field"><label>Телефон</label><input class="input" name="phone" type="tel" required maxlength="25" placeholder="+7 7__ ___ __ __"></div>
            <div class="field"><label>Instagram</label><input class="input" name="instagram" maxlength="60" placeholder="@username"></div>
          </div>
          <div class="row2">
            <div class="field"><label>Город</label><input class="input" name="city" maxlength="40"></div>
            <div class="field"><label>Адрес</label><input class="input" name="address" required maxlength="120" placeholder="Улица, дом, студия"></div>
          </div>` : ''}
        <div class="err" id="serr"></div>
        <button class="btn btn-dark btn-block">${mode === 'login' ? 'Войти' : 'Создать кабинет'}</button>
      </form>
    </div>`;
  };
  draw();
  app.onclick = e => { const t = e.target.closest('[data-mode]'); if (t) { mode = t.dataset.mode; draw(); } };
  app.onsubmit = async e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const email = f.email.trim().toLowerCase();
    const err = $('#serr');
    if (API) {
      // пароль проверяет только сервер
      if (mode === 'reg' && digits(f.phone).length < 7) { err.textContent = 'Проверьте номер телефона'; return; }
      const btn = e.target.querySelector('button'); btn.disabled = true; err.textContent = '';
      try {
        const r = await fetch(API + (mode === 'login' ? '/login' : '/register'), {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, email }) });
        const res = await r.json().catch(() => ({}));
        if (!r.ok || !res.token) { err.textContent = res.error || 'Не получилось — попробуйте ещё раз'; return; }
        setSession({ role: 'stylist', id: res.id, token: res.token });
        await pull();
        location.hash = mode === 'login' ? '#/cabinet' : '#/cabinet/services';
        if (mode === 'reg') setTimeout(() => toast('Кабинет создан! Добавьте свои услуги и цены'), 300);
      } catch { err.textContent = 'Нет связи с сервером — проверьте Wi-Fi'; }
      finally { btn.disabled = false; }
      return;
    }
    if (mode === 'login') {
      const st = db.stylists.find(s => s.email === email && s.pass === hash(f.pass));
      if (!st) { err.textContent = 'Неверный email или пароль'; return; }
      setSession({ role: 'stylist', id: st.id }); location.hash = '#/cabinet';
    } else {
      if (db.stylists.some(s => s.email === email)) { err.textContent = 'Этот email уже зарегистрирован'; return; }
      if (digits(f.phone).length < 7) { err.textContent = 'Проверьте номер телефона'; return; }
      const st = {
        id: uid(), name: f.name.trim(), specialty: f.specialty.trim(), email, pass: hash(f.pass),
        phone: f.phone.trim(), instagram: igHandle(f.instagram), city: f.city.trim(), address: f.address.trim(),
        about: '', photo: '', hue: Math.floor(Math.random() * 360), currency: '₸',
        services: [{ id: uid(), name: 'Женская стрижка', duration: 60, price: 2000 }],
        hours: defaultHours(), blocked: [], offDays: [], createdAt: Date.now(), demo: false,
      };
      db.stylists.push(st); save();
      setSession({ role: 'stylist', id: st.id });
      location.hash = '#/cabinet/services';
      setTimeout(() => toast('Кабинет создан! Добавьте свои услуги и цены'), 300);
    }
  };
}

/* =========================================================
   STYLIST CABINET
   ========================================================= */
let cabDate = null;
function Cabinet(tab) {
  const st = me();
  if (!st) { location.hash = '#/pro'; return; }
  const TABS = {
    bookings: ['Записи', I.tBook], kassa: ['Касса', I.tCash], income: ['Аналитика', I.tMoney], schedule: ['График', I.tClock],
    profile: ['Профиль', I.tUser], services: ['Услуги', I.tTag],
  };
  const IN_PROFILE = ['services']; // открываются из «Профиля», в нижнем меню их нет
  if (!TABS[tab]) tab = 'bookings';
  app.innerHTML = `
  <div class="wrap cab">
    <div class="cab-top">${avatar(st, 'sm')}<div><p class="eyebrow">Кабинет · ${esc(TABS[tab][0])}</p><div class="cab-name">${esc(st.name)}</div></div></div>
    <div id="cab"></div>
  </div>
  <nav class="tabbar">${Object.entries(TABS).filter(([k]) => !IN_PROFILE.includes(k)).map(([k, [label, ic]]) => `
    <a class="tab-i ${k === tab || (k === 'profile' && IN_PROFILE.includes(tab)) ? 'on' : ''}" href="#/cabinet/${k}">${ic}<span>${label}</span>${k === 'bookings' ? '<b class="badge" id="badge"></b>' : ''}</a>`).join('')}
  </nav>`;
  ({ bookings: CabBookings, kassa: CabKassa, income: CabIncome, schedule: CabSchedule, services: CabServices, profile: CabProfile })[tab](st);
  updateBadge(st);

  $('.cab').addEventListener('click', e => {
    if (e.target.closest('[data-logout]')) {
      if (API && session?.token) fetch(API + '/logout', { method: 'POST', headers: authHeaders(true), body: '{}' }).catch(() => { });
      setSession(null); localStorage.removeItem(ROLE_KEY); location.hash = '#/start'; toast('Вы вышли из кабинета'); return; }
    if (e.target.closest('[data-copy]')) {
      const url = location.href.split('#')[0] + '#/s/' + st.id;
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast('Ссылка скопирована — отправьте её клиентам'), () => prompt('Ссылка на вашу страницу:', url));
      else prompt('Ссылка на вашу страницу:', url);
    }
  });
}
/** красный кружок с числом новых записей — как у корзины в магазине */
function updateBadge(st) {
  const el = $('#badge'); if (!el) return;
  const t = todayISO();
  const n = db.bookings.filter(b => b.stylistId === st.id && b.status === 'active' && !b.confirmed && b.date >= t).length;
  el.textContent = n > 99 ? '99+' : n; el.hidden = !n;
}

function CabBookings(st) {
  const now = new Date(), t = todayISO(), nowMin = now.getHours() * 60 + now.getMinutes();
  const weekEnd = iso(addDays(now, 7));
  const mine = db.bookings.filter(b => b.stylistId === st.id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const isPast = b => b.date < t || (b.date === t && toMin(b.time) + b.duration <= nowMin);
  const upcoming = mine.filter(b => !isPast(b) && b.status === 'active');
  const past = mine.filter(b => isPast(b) || b.status !== 'active').reverse().slice(0, 30);
  const todayN = upcoming.filter(b => b.date === t).length;
  const week = upcoming.filter(b => b.date < weekEnd);
  const income = week.reduce((s, b) => s + b.price, 0);
  const waiting = upcoming.filter(b => !b.confirmed);

  const groups = {};
  upcoming.forEach(b => (groups[b.date] ||= []).push(b));
  const row = (b, actions = true) => `
    <div class="bk ${b.status !== 'active' ? 'cancelled' : ''}">
      <div class="t">${b.time}<small>${durText(b.duration)}</small></div>
      <div class="bk-info">
        <div class="who">${esc(b.guestName)} ${actions ? bookTag(b) : statusTag(b)}</div>
        <div class="what">${esc(b.serviceName)} · ${esc(money(b.price, st.currency))}${b.deposit ? ` · предопл. ${tenge(b.deposit)}` : ''}</div>
        <div class="what">${esc(b.guestPhone)}</div>
        ${b.note ? `<div class="note">«${esc(b.note)}»</div>` : ''}
      </div>
      <div class="bk-actions">
        <a class="round-btn" href="tel:+${digits(b.guestPhone)}" title="Позвонить" aria-label="Позвонить">${I.phone}</a>
        ${actions ? (b.confirmed ? '' : `<button class="round-btn ok" data-confirm="${b.id}" title="Подтвердить" aria-label="Подтвердить">✓<span class="txt">Подтвердить</span></button>`)
          : b.status === 'active' ? `<button class="link-btn" data-noshow="${b.id}">Не пришла</button>`
          : b.status === 'noshow' ? `<button class="link-btn" data-noshow="${b.id}">Вернуть</button>` : ''}
      </div>
    </div>`;

  $('#cab').innerHTML = `
    <div class="stats">
      <div class="stat"><b>${todayN}</b><span>Сегодня</span></div>
      <div class="stat"><b>${week.length}</b><span>За 7 дней</span></div>
      <div class="stat"><b>${income.toLocaleString('ru-RU')}</b><span>Ожидается, ${esc(st.currency)}</span></div>
    </div>
    <div class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <h3>Предстоящие записи</h3>
        ${waiting.length > 1 ? `<button class="btn btn-ghost btn-sm" data-confirm-all>Подтвердить все (${waiting.length})</button>` : ''}
      </div>
      ${upcoming.length ? Object.entries(groups).map(([d, list]) => `<div class="day-group"><h5>${/^\d/.test(dateRel(d)) ? '' : esc(dateRel(d)) + ' · '}${esc(dateLong(d))}</h5>${list.map(b => row(b)).join('')}</div>`).join('')
        : `<div class="empty"><div class="serif">Пока пусто</div>Отправьте клиентам ссылку из «Профиля»</div>`}
    </div>
    ${past.length ? `<div class="panel"><h3>История</h3>${past.map(b => `<div class="day-group" style="margin-bottom:0"><h5>${esc(dateLong(b.date))}</h5>${row(b, false)}</div>`).join('')}</div>` : ''}`;

  updateBadge(st);
  app.onclick = e => {
    const ns = e.target.closest('[data-noshow]');
    if (ns) {
      const b = db.bookings.find(x => x.id === ns.dataset.noshow);
      if (b) { b.status = b.status === 'noshow' ? 'active' : 'noshow'; save(); CabBookings(st); toast(b.status === 'noshow' ? 'Отмечено: клиент не пришёл — не учитывается в доходе' : 'Визит возвращён в доход'); }
      return;
    }
    const c = e.target.closest('[data-confirm]');
    if (c) {
      const b = db.bookings.find(x => x.id === c.dataset.confirm);
      if (b) { b.confirmed = true; save(); CabBookings(st); toast(`Запись ${b.guestName} забронирована ✓`); }
      return;
    }
    if (e.target.closest('[data-confirm-all]')) {
      waiting.forEach(w => { const b = db.bookings.find(x => x.id === w.id); if (b) b.confirmed = true; });
      save(); CabBookings(st); toast('Все записи забронированы ✓');
    }
  };
}

function timeOptions(sel, from = 6 * 60, to = 23 * 60) {
  let o = ''; for (let m = from; m <= to; m += 30) o += `<option ${toTime(m) === sel ? 'selected' : ''}>${toTime(m)}</option>`; return o;
}
function CabSchedule(st) {
  if (!cabDate || cabDate < todayISO()) cabDate = todayISO();
  const order = [1, 2, 3, 4, 5, 6, 0];
  const dates = Array.from({ length: 30 }, (_, i) => iso(addDays(new Date(), i)));
  const wd = parseDate(cabDate).getDay(), h = st.hours[wd];
  const weekdayOff = !h.on, dayOff = (st.offDays || []).includes(cabDate);

  let cells = '';
  if (!weekdayOff && !dayOff) {
    const bks = db.bookings.filter(b => b.stylistId === st.id && b.date === cabDate && b.status === 'active');
    const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes(), isToday = cabDate === todayISO();
    for (let t = toMin(h.from); t < toMin(h.to); t += STEP) {
      const time = toTime(t);
      const b = bks.find(x => t >= toMin(x.time) && t < toMin(x.time) + x.duration);
      const blocked = st.blocked.includes(`${cabDate} ${time}`);
      const past = isToday && t + STEP <= nowMin;
      if (b) cells += `<div class="cell booked"><b>${time}</b><span>${toMin(b.time) === t ? esc(b.guestName) : '↳ ' + esc(b.guestName)}</span></div>`;
      else if (blocked) cells += `<button class="cell blocked" data-slot="${time}" ${past ? 'disabled' : ''}><b>${time}</b><span>закрыто</span></button>`;
      else cells += `<button class="cell free" data-slot="${time}" ${past ? 'disabled style="opacity:.4"' : ''}><b>${time}</b><span>${past ? 'прошло' : 'свободно'}</span></button>`;
    }
  }

  $('#cab').innerHTML = `
    <div class="panel">
      <h3>Окна на конкретный день</h3>
      <p class="muted">Нажмите на время, чтобы закрыть или открыть его для записи. Занятые клиентами окна изменить нельзя.</p>
      <div class="dates">${dates.map(d => {
        const dt = parseDate(d), off = isDayOff(st, d);
        const n = db.bookings.filter(b => b.stylistId === st.id && b.date === d && b.status === 'active').length;
        return `<button class="date ${d === cabDate ? 'on' : ''} ${off ? 'off' : ''}" data-cdate="${d}">
          <div class="wd">${d === todayISO() ? 'Сег' : WD[dt.getDay()]}</div><div class="d">${dt.getDate()}</div><div class="m">${n ? n + ' зап.' : MON_SHORT[dt.getMonth()]}</div></button>`;
      }).join('')}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-top:18px">
        <div class="serif" style="font-size:26px">${esc(dateLong(cabDate))}</div>
        ${weekdayOff ? `<span class="muted small-text">${WD_FULL[wd]} — выходной по графику (включите его ниже)</span>`
          : `<label class="switch"><input type="checkbox" data-dayoff ${dayOff ? 'checked' : ''}><span class="tr"></span>Выходной в этот день</label>`}
      </div>
      ${cells ? `<div class="cells">${cells}</div>
        <div class="legend"><span><i></i>свободно</span><span><i style="background:repeating-linear-gradient(135deg,var(--soft) 0 3px,transparent 3px 6px)"></i>закрыто вами</span><span><i style="background:var(--accent-soft);border-color:transparent"></i>запись клиента</span></div>
        <div style="margin-top:16px;display:flex;gap:16px"><button class="link-btn" data-closeall>Закрыть все свободные</button><button class="link-btn" data-openall>Открыть все</button></div>`
        : `<div class="hint" style="margin-top:18px">Этот день закрыт для записи.</div>`}
    </div>

    <div class="panel">
      <h3>Рабочие часы</h3>
      <p class="muted">Ваш обычный график по дням недели. Клиенты видят окна только в рабочее время.</p>
      <div class="hours">${order.map(d => {
        const x = st.hours[d];
        return `<div class="hour-row">
          <label class="switch"><input type="checkbox" data-hon="${d}" ${x.on ? 'checked' : ''}><span class="tr"></span>${WD_FULL[d]}</label>
          <div class="times-sel ${x.on ? '' : 'disabled'}">
            <select class="select" data-hfrom="${d}">${timeOptions(x.from)}</select><span class="muted">—</span>
            <select class="select" data-hto="${d}">${timeOptions(x.to)}</select>
          </div></div>`;
      }).join('')}</div>
    </div>`;

  app.onclick = e => {
    const d = e.target.closest('[data-cdate]'), s = e.target.closest('[data-slot]');
    if (d) { cabDate = d.dataset.cdate; CabSchedule(st); return; }
    if (s && !s.disabled) {
      const k = `${cabDate} ${s.dataset.slot}`;
      st.blocked = st.blocked.includes(k) ? st.blocked.filter(x => x !== k) : [...st.blocked, k];
      save(); CabSchedule(st); return;
    }
    if (e.target.closest('[data-closeall]')) {
      $$('.cell.free:not([disabled])').forEach(c => st.blocked.push(`${cabDate} ${c.dataset.slot}`));
      save(); CabSchedule(st); toast('Все свободные окна закрыты'); return;
    }
    if (e.target.closest('[data-openall]')) {
      st.blocked = st.blocked.filter(k => !k.startsWith(cabDate + ' ')); save(); CabSchedule(st); return;
    }
  };
  app.onchange = e => {
    const el = e.target;
    if (el.matches('[data-dayoff]')) {
      st.offDays = el.checked ? [...new Set([...(st.offDays || []), cabDate])] : st.offDays.filter(x => x !== cabDate);
      const n = db.bookings.filter(b => b.stylistId === st.id && b.date === cabDate && b.status === 'active').length;
      save(); CabSchedule(st);
      if (el.checked && n) toast(`Внимание: на этот день уже ${n} зап. — они сохранятся`);
    } else if (el.dataset.hon) {
      st.hours[el.dataset.hon].on = el.checked; save(); CabSchedule(st); toast('График сохранён');
    } else if (el.dataset.hfrom || el.dataset.hto) {
      const d = el.dataset.hfrom || el.dataset.hto, x = st.hours[d];
      const from = el.dataset.hfrom ? el.value : x.from, to = el.dataset.hto ? el.value : x.to;
      if (toMin(from) >= toMin(to)) { toast('Начало должно быть раньше окончания'); CabSchedule(st); return; }
      x.from = from; x.to = to; save(); CabSchedule(st); toast('График сохранён');
    }
  };
}

function CabServices(st) {
  const row = s => `
    <div class="svc-row" data-row="${s.id}">
      <input class="input svc-name" data-f="name" value="${esc(s.name)}" placeholder="Название услуги" maxlength="80">
      <select class="input select" data-f="duration" style="width:100%">${DURATIONS.map(d => `<option value="${d}" ${+s.duration === d ? 'selected' : ''}>${durText(d)}</option>`).join('')}</select>
      <input class="input" data-f="price" type="number" min="0" step="50" value="${esc(s.price)}" placeholder="Цена">
      <button class="icon-btn" data-del="${s.id}" title="Удалить">${I.trash}</button>
    </div>`;
  $('#cab').innerHTML = `
    <a class="back-link" href="#/cabinet/profile">‹ Профиль</a>
    <div class="panel">
      <h3>Услуги и цены</h3>
      <p class="muted">Только вы можете менять цены. Длительность определяет, сколько времени займёт запись в расписании.</p>
      <div class="field" style="max-width:220px;margin-bottom:22px"><label>Валюта</label>
        <select class="input select" id="cur" style="width:100%">${CURRENCIES.map(c => `<option ${c === st.currency ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="svc-row svc-head"><span>Услуга</span><span>Длительность</span><span>Цена, ${esc(st.currency)}</span><span></span></div>
      <div id="svcs">${st.services.map(row).join('')}</div>
      <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">
        <button class="btn btn-ghost btn-sm" data-add>+ Добавить услугу</button>
        <button class="btn btn-dark btn-sm" data-save>Сохранить</button>
      </div>
    </div>`;

  const collect = () => $$('[data-row]').map(r => ({
    id: r.dataset.row,
    name: $('[data-f=name]', r).value.trim(),
    duration: +$('[data-f=duration]', r).value,
    price: Math.max(0, +$('[data-f=price]', r).value || 0),
  }));
  app.onclick = e => {
    if (e.target.closest('[data-add]')) {
      $('#svcs').insertAdjacentHTML('beforeend', row({ id: uid(), name: '', duration: 60, price: '' }));
      $('#svcs .svc-row:last-child input').focus(); return;
    }
    const d = e.target.closest('[data-del]');
    if (d) { d.closest('[data-row]').remove(); return; }
    if (e.target.closest('[data-save]')) {
      const list = collect();
      if (list.some(s => !s.name)) { toast('Укажите название для каждой услуги'); return; }
      st.services = list; st.currency = $('#cur').value; save(); CabServices(st); toast('Услуги и цены сохранены');
    }
  };
  app.onchange = e => { if (e.target.id === 'cur') { st.services = collect().filter(s => s.name); st.currency = e.target.value; save(); CabServices(st); } };
}

function CabProfile(st) {
  $('#cab').innerHTML = `
    <div class="menu-list">
      <a class="menu-row" href="#/cabinet/services">${I.tTag}<span>Услуги и цены</span><i>›</i></a>
      <a class="menu-row" href="#/">${I.eye}<span>Глазами клиента</span><i>›</i></a>
      <a class="menu-row" href="#/s/${st.id}">${I.page}<span>Моя страница</span><i>›</i></a>
      <button class="menu-row" data-copy>${I.link}<span>Ссылка для клиентов</span><i>›</i></button>
      <button class="menu-row danger" data-logout>${I.out}<span>Выйти</span></button>
    </div>
    <div class="panel" style="max-width:720px">
      <h3>Мои данные</h3>
      <div class="photo-up">
        <div id="pava">${avatar(st, 'lg')}</div>
        <div style="display:grid;gap:8px;justify-items:start">
          <label class="btn btn-ghost btn-sm" style="cursor:pointer">Загрузить фото<input type="file" accept="image/*" id="photo" hidden></label>
          ${st.photo ? '<button class="link-btn" data-rmphoto>Удалить фото</button>' : ''}
        </div>
      </div>
      <form class="form" id="pf" style="margin-top:18px">
        <div class="row2">
          <div class="field"><label>Имя и фамилия</label><input class="input" name="name" required maxlength="60" value="${esc(st.name)}"></div>
          <div class="field"><label>Специализация</label><input class="input" name="specialty" maxlength="80" value="${esc(st.specialty)}"></div>
        </div>
        <div class="field"><label>О себе</label><textarea class="input" name="about" maxlength="500" placeholder="Расскажите о своём стиле и опыте">${esc(st.about)}</textarea></div>
        <div class="row2">
          <div class="field"><label>Телефон</label><input class="input" name="phone" type="tel" required maxlength="25" value="${esc(st.phone)}"></div>
          <div class="field"><label>Instagram</label><input class="input" name="instagram" maxlength="60" value="${st.instagram ? '@' + esc(igHandle(st.instagram)) : ''}" placeholder="@username"></div>
        </div>
        <div class="row2">
          <div class="field"><label>Город</label><input class="input" name="city" maxlength="40" value="${esc(st.city)}"></div>
          <div class="field"><label>Адрес</label><input class="input" name="address" required maxlength="120" value="${esc(st.address)}"></div>
        </div>
        <div class="err" id="perr"></div>
        <h3 style="margin-top:18px">WhatsApp и предоплата</h3>
        <div class="row2">
          <div class="field"><label>WhatsApp (если другой номер)</label><input class="input" name="whatsapp" type="tel" maxlength="25" value="${esc(st.whatsapp || '')}" placeholder="как телефон"></div>
          <div class="field"><label>Предоплата за бронь</label>
            <select class="input select" name="deposit" style="width:100%">
              ${[0, 1000, 2000].map(v => `<option value="${v}" ${depositOf(st) === v ? 'selected' : ''}>${v ? tenge(v) : 'Без предоплаты'}</option>`).join('')}
            </select></div>
        </div>
        <div class="row2">
          <div class="field"><label>Номер Kaspi</label><input class="input" name="kaspi" type="tel" maxlength="25" value="${esc(st.kaspi || '')}" placeholder="+7 7__ ___ __ __"></div>
          <div class="field"><label>Имя получателя в Kaspi</label><input class="input" name="kaspiName" maxlength="40" value="${esc(st.kaspiName || '')}" placeholder="Например: Анна Б."></div>
        </div>
        <div class="field"><label>Ссылка Kaspi Pay (необязательно)</label><input class="input" name="kaspiLink" type="url" maxlength="200" value="${esc(st.kaspiLink || '')}" placeholder="https://pay.kaspi.kz/..."></div>
        <button class="btn btn-dark" style="justify-self:start">Сохранить профиль</button>
      </form>
    </div>`;

  app.onchange = async e => {
    if (e.target.id !== 'photo' || !e.target.files[0]) return;
    try {
      const old = st.photo; st.photo = await readPhoto(e.target.files[0]);
      if (!save()) { st.photo = old; return; }
      CabProfile(st); renderNav(); toast('Фото обновлено');
    } catch { toast('Не удалось прочитать изображение'); }
  };
  app.onclick = e => { if (e.target.closest('[data-rmphoto]')) { st.photo = ''; save(); CabProfile(st); } };
  app.onsubmit = e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (digits(f.phone).length < 7) { $('#perr').textContent = 'Проверьте номер телефона'; return; }
    const link = f.kaspiLink.trim();
    if (link && !/^https:\/\//i.test(link)) { $('#perr').textContent = 'Ссылка Kaspi должна начинаться с https://'; return; }
    if (+f.deposit && digits(f.kaspi || f.phone).length < 7) { $('#perr').textContent = 'Укажите номер Kaspi для предоплаты'; return; }
    Object.assign(st, {
      name: f.name.trim(), specialty: f.specialty.trim(), about: f.about.trim(), phone: f.phone.trim(),
      instagram: igHandle(f.instagram), city: f.city.trim(), address: f.address.trim(),
      whatsapp: f.whatsapp.trim(), deposit: +f.deposit || 0, kaspi: f.kaspi.trim(), kaspiName: f.kaspiName.trim(), kaspiLink: link,
    });
    save(); $('#perr').textContent = ''; toast('Профиль сохранён');
    $('.cab-name').textContent = st.name;
  };
}

/* ---------------- ДОХОД ---------------- */
const statusTag = b => b.status === 'cancelled' ? '<span class="tag">отменена</span>'
  : b.status === 'noshow' ? '<span class="tag">не пришла</span>' : '';
/** Статус для предстоящей записи: подтверждена мастером или ждёт подтверждения */
const bookTag = (b, forGuest) => b.confirmed
  ? '<span class="tag tag-ok">✓ Забронировано</span>'
  : `<span class="tag tag-wait">${forGuest ? 'Ожидает подтверждения' : 'Новая'}</span>`;
const MON_NOM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MON_ABBR = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
function niceMax(v) {
  if (v <= 0) return 1000;
  const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}
const shortMoney = n => n >= 1e6 ? (n / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' млн'
  : n >= 1e4 ? Math.round(n / 1000) + ' тыс' : n.toLocaleString('ru-RU');

let incPeriod = 'month', incOffset = 0, expFormOpen = false;
const EXP_CATS = [
  ['materials', '🎨', 'Материалы и краски'], ['rent', '🏠', 'Аренда'], ['tools', '✂️', 'Инструменты'],
  ['ads', '📣', 'Реклама'], ['transport', '🚕', 'Транспорт'], ['study', '🎓', 'Обучение'], ['other', '📦', 'Другое'],
];
const expCat = id => EXP_CATS.find(c => c[0] === id) || EXP_CATS[EXP_CATS.length - 1];
function incomeRange(period, offset) {
  const now = new Date();
  if (period === 'week') {
    const day = (now.getDay() + 6) % 7; // понедельник = 0
    const start = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), -day + offset * 7);
    const end = addDays(start, 6);
    const buckets = Array.from({ length: 7 }, (_, i) => { const d = addDays(start, i); return { key: iso(d), from: iso(d), to: iso(d), label: WD[d.getDay()], full: dateLong(iso(d)) }; });
    const title = `${start.getDate()} ${MON[start.getMonth()]} — ${end.getDate()} ${MON[end.getMonth()]}`;
    return { from: iso(start), to: iso(end), buckets, title };
  }
  if (period === 'month') {
    const m = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const buckets = Array.from({ length: days }, (_, i) => {
      const d = new Date(m.getFullYear(), m.getMonth(), i + 1);
      return { key: iso(d), from: iso(d), to: iso(d), label: (i + 1) % 5 === 0 || i === 0 ? String(i + 1) : '', full: dateLong(iso(d)) };
    });
    return { from: buckets[0].from, to: buckets[days - 1].to, buckets, title: `${MON_NOM[m.getMonth()]} ${m.getFullYear()}` };
  }
  const y = now.getFullYear() + offset;
  const buckets = Array.from({ length: 12 }, (_, i) => {
    const last = new Date(y, i + 1, 0).getDate();
    return { key: `${y}-${pad(i + 1)}`, from: `${y}-${pad(i + 1)}-01`, to: `${y}-${pad(i + 1)}-${pad(last)}`, label: MON_ABBR[i], full: `${MON_NOM[i]} ${y}` };
  });
  return { from: `${y}-01-01`, to: `${y}-12-31`, buckets, title: String(y) };
}

function CabIncome(st) {
  const cur = st.currency;
  const now = new Date(), t = todayISO(), nowMin = now.getHours() * 60 + now.getMinutes();
  const isDone = b => b.date < t || (b.date === t && toMin(b.time) + b.duration <= nowMin);
  const mine = db.bookings.filter(b => b.stylistId === st.id);
  const R = incomeRange(incPeriod, incOffset);
  const prevR = incomeRange(incPeriod, incOffset - 1);
  const inR = (b, r) => b.date >= r.from && b.date <= r.to;

  // клиенты без записи из «Кассы» тоже идут в доход
  const active = mine.filter(b => b.status === 'active').concat(walkinsAsBookings(st));
  const earnedList = active.filter(b => inR(b, R) && isDone(b));
  const expectedList = active.filter(b => inR(b, R) && !isDone(b));
  const earned = earnedList.reduce((a, b) => a + b.price, 0);
  const expected = expectedList.reduce((a, b) => a + b.price, 0);
  const prevEarned = active.filter(b => inR(b, prevR) && isDone(b)).reduce((a, b) => a + b.price, 0);
  const avg = earnedList.length ? Math.round(earned / earnedList.length) : 0;
  const noshows = mine.filter(b => b.status === 'noshow' && inR(b, R)).length;
  const clients = new Set(earnedList.map(b => digits(b.guestPhone) || b.id)).size;
  const allTime = active.filter(isDone).reduce((a, b) => a + b.price, 0);

  // расходы за период
  st.expenses ||= [];
  const expList = st.expenses.filter(x => inR(x, R)).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  const spent = expList.reduce((a, x) => a + x.amount, 0);
  const profit = earned - spent;
  const prevSpent = st.expenses.filter(x => inR(x, prevR)).reduce((a, x) => a + x.amount, 0);
  const prevProfit = prevEarned - prevSpent;

  // сколько зарабатываем за день
  const today = active.filter(b => b.date === t && isDone(b)).reduce((a, b) => a + b.price, 0);
  const workDays = new Set(earnedList.map(b => b.date)).size;
  const perDay = workDays ? Math.round(earned / workDays) : 0;

  // постоянные клиенты — за всё время, по номеру телефона
  const byClient = {};
  active.filter(isDone).forEach(b => {
    const k = waNumber(b.guestPhone); if (k.length < 7) return;
    const c = (byClient[k] ||= { name: b.guestName, phone: b.guestPhone, n: 0, sum: 0, last: '' });
    c.n++; c.sum += b.price;
    if (b.date >= c.last) { c.last = b.date; if (b.guestName && b.guestName !== 'Без записи') c.name = b.guestName; }
  });
  const allClients = Object.values(byClient);
  const regulars = allClients.filter(c => c.n > 1).sort((a, b) => b.n - a.n || b.sum - a.sum);
  const retPct = allClients.length ? Math.round(regulars.length / allClients.length * 100) : 0;
  const byCat = {};
  expList.forEach(x => { byCat[x.cat] = (byCat[x.cat] || 0) + x.amount; });
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const catMax = cats[0]?.[1] || 1;

  let delta = '';
  if (prevProfit > 0) {
    const pct = Math.round((profit - prevProfit) / prevProfit * 100);
    delta = `<span class="delta ${pct >= 0 ? 'up' : 'down'}">${pct >= 0 ? '↑' : '↓'} ${Math.abs(pct)}%</span>`;
  }

  // данные для графика
  const data = R.buckets.map(k => {
    const inB = b => b.date >= k.from && b.date <= k.to;
    const e = earnedList.filter(inB), x = expectedList.filter(inB);
    return { ...k, earned: e.reduce((a, b) => a + b.price, 0), expected: x.reduce((a, b) => a + b.price, 0), n: e.length + x.length };
  });
  const max = niceMax(Math.max(...data.map(d => d.earned + d.expected), 0));
  const todayKey = incPeriod === 'year' ? t.slice(0, 7) : t;
  const hasExpected = data.some(d => d.expected > 0);

  // по услугам
  const bySvc = {};
  earnedList.concat(expectedList).forEach(b => {
    const k = b.serviceName; (bySvc[k] ||= { name: k, sum: 0, n: 0 }); bySvc[k].sum += b.price; bySvc[k].n++;
  });
  const svcs = Object.values(bySvc).sort((a, b) => b.sum - a.sum);
  const svcMax = svcs[0]?.sum || 1;

  const PERIODS = { week: 'Неделя', month: 'Месяц', year: 'Год' };
  $('#cab').innerHTML = `
    <div class="panel income">
      <div class="inc-top">
        <div class="seg-ctl">${Object.entries(PERIODS).map(([k, v]) => `<button class="${k === incPeriod ? 'on' : ''}" data-period="${k}">${v}</button>`).join('')}</div>
        <div class="inc-nav">
          <button class="icon-btn" data-shift="-1" aria-label="Назад">‹</button>
          <span>${esc(R.title)}</span>
          <button class="icon-btn" data-shift="1" aria-label="Вперёд" ${incOffset >= 0 ? 'disabled style="opacity:.25"' : ''}>›</button>
        </div>
      </div>

      <div class="hero-num">
        <span class="eyebrow">Чистая прибыль</span>
        <b class="${profit < 0 ? 'neg' : ''}">${profit < 0 ? '−' : ''}${esc(money(Math.abs(profit), cur))}</b>
        <span class="muted small-text">${delta} ${prevProfit > 0 ? 'к прошлому периоду' : ''}${expected ? ` · ещё ожидается ${esc(money(expected, cur))} по записям` : ''}</span>
      </div>

      <div class="pnl">
        <div><span>Доход</span><b>${shortMoney(earned)}</b></div>
        <i>−</i>
        <div><span>Расходы</span><b>${shortMoney(spent)}</b></div>
        <i>=</i>
        <div class="${profit >= 0 ? 'pos' : 'neg'}"><span>Прибыль</span><b>${profit < 0 ? '−' : ''}${shortMoney(Math.abs(profit))}</b></div>
      </div>

      <div class="stats four">
        <div class="stat"><b>${shortMoney(today)}</b><span>Сегодня, ${esc(cur)}</span></div>
        <div class="stat"><b>${shortMoney(perDay)}</b><span>В среднем за рабочий день, ${esc(cur)}</span></div>
        <div class="stat"><b>${shortMoney(avg)}</b><span>Средний чек, ${esc(cur)}</span></div>
        <div class="stat"><b>${clients}</b><span>Клиентов · ${earnedList.length} визитов</span></div>
      </div>

      <div class="chart-wrap">
        <div class="legend chart-legend">
          <span><i style="background:var(--accent);border-color:transparent"></i>Заработано</span>
          ${hasExpected ? `<span><i class="tex"></i>Ожидается</span>` : ''}
        </div>
        <div class="chart" id="chart">
          <div class="grid-l" style="bottom:100%"><span>${shortMoney(max)}</span></div>
          <div class="grid-l" style="bottom:50%"><span>${shortMoney(max / 2)}</span></div>
          <div class="bars">
            ${data.map((d, i) => {
              const he = d.earned / max * 100, hx = d.expected / max * 100;
              return `<div class="bcol ${d.key === todayKey ? 'today' : ''}" data-i="${i}">
                ${d.expected ? `<div class="seg exp ${d.earned ? '' : 'top'}" style="height:${hx}%"></div>` : ''}
                ${d.earned ? `<div class="seg earned ${d.expected ? '' : 'top'}" style="height:${he}%"></div>` : ''}
              </div>`;
            }).join('')}
          </div>
          <div class="ctip" id="ctip"></div>
        </div>
        <div class="xlabels">${data.map(d => `<span class="${d.key === todayKey ? 'today' : ''}">${d.label}</span>`).join('')}</div>
      </div>
      ${!earned && !expected ? `<p class="muted small-text" style="text-align:center;margin-top:18px">За этот период записей нет</p>` : ''}
    </div>

    <div class="panel" id="exp">
      <div class="exp-head">
        <h3>Расходы</h3>
        <button class="btn btn-dark btn-sm" data-exp-toggle>${expFormOpen ? 'Закрыть' : '+ Добавить'}</button>
      </div>
      ${expFormOpen ? `
      <form class="exp-form" id="expf">
        <div class="exp-cats">${EXP_CATS.map(([id, ic, name], i) => `
          <label class="exp-cat"><input type="radio" name="cat" value="${id}" ${i === 0 ? 'checked' : ''}><span>${ic} ${name}</span></label>`).join('')}
        </div>
        <div class="row2">
          <div class="field"><label>Сумма, ${esc(cur)}</label><input class="input" name="amount" type="number" inputmode="numeric" min="1" step="1" required placeholder="0"></div>
          <div class="field"><label>Дата</label><input class="input" name="date" type="date" required value="${todayISO()}" max="${todayISO()}"></div>
        </div>
        <div class="field"><label>Комментарий (необязательно)</label><input class="input" name="note" maxlength="80" placeholder="Например: краска Wella, 3 тюбика"></div>
        <button class="btn btn-dark btn-block">Сохранить расход</button>
      </form>` : ''}
      ${cats.length ? `<div class="exp-cats-sum">${cats.map(([id, sum]) => { const [, ic, name] = expCat(id); return `
        <div class="svc-inc">
          <div class="svc-inc-row"><span>${ic} ${name}</span><b>${esc(money(sum, cur))}</b></div>
          <div class="svc-inc-bar exp-bar"><i style="width:${Math.max(2, sum / catMax * 100)}%"></i></div>
        </div>`; }).join('')}</div>` : ''}
      ${expList.length ? `<div class="exp-list">${expList.map(x => { const [, ic, name] = expCat(x.cat); return `
        <div class="exp-row">
          <span class="exp-ic">${ic}</span>
          <div class="exp-info"><b>${esc(x.note || name)}</b><span>${esc(dateRel(x.date))}${x.note ? ' · ' + name : ''}</span></div>
          <b class="exp-sum">−${esc(money(x.amount, cur))}</b>
          <button class="exp-del" data-exp-del="${x.id}" aria-label="Удалить">${I.x}</button>
        </div>`; }).join('')}</div>`
      : expFormOpen ? '' : `<div class="hint">За этот период расходов нет. Нажмите «+ Добавить», чтобы записать трату.</div>`}
    </div>

    <div class="panel">
      <h3>Постоянные клиенты</h3>
      ${allClients.length ? `<div class="ret-head"><b>${retPct}%</b><span>${regulars.length} из ${allClients.length} ${plural(allClients.length, 'клиента', 'клиентов', 'клиентов')} пришли снова</span></div>` : ''}
      ${regulars.length ? `<div class="exp-list">${regulars.slice(0, 15).map(c => `
        <div class="exp-row">
          <span class="exp-ic ret-n">${c.n}×</span>
          <div class="exp-info"><b>${esc(c.name || 'Клиент')}</b><span>${esc(c.phone)} · был(а) ${esc(dateRel(c.last).toLowerCase())}</span></div>
          <b class="exp-sum">${esc(money(c.sum, cur))}</b>
          <a class="exp-del" href="tel:+${waNumber(c.phone)}" aria-label="Позвонить">${I.phone}</a>
        </div>`).join('')}</div>`
      : `<div class="hint">Пока никто не приходил повторно. Указывайте телефон клиента в «Кассе» — так будет видно, кто возвращается.</div>`}
    </div>

    <div class="panel">
      <h3>Доход по услугам</h3>
      <p class="muted">Заработанное и ожидаемое за выбранный период</p>
      ${svcs.length ? svcs.map(x => `
        <div class="svc-inc">
          <div class="svc-inc-row"><span>${esc(x.name)} <span class="muted">· ${x.n}</span></span><b>${esc(money(x.sum, cur))}</b></div>
          <div class="svc-inc-bar"><i style="width:${Math.max(2, x.sum / svcMax * 100)}%"></i></div>
        </div>`).join('') : `<div class="hint">Пока нет данных</div>`}
    </div>

    <div class="stats">
      <div class="stat"><b>${shortMoney(allTime)}</b><span>Всего заработано, ${esc(cur)}</span></div>
      <div class="stat"><b>${active.filter(isDone).length}</b><span>Всего визитов</span></div>
      <div class="stat"><b>${noshows}</b><span>Не пришли за период</span></div>
    </div>
    <p class="muted small-text" style="margin-top:-8px">Доход считается по прошедшим записям и клиентам без записи из «Кассы». Отменённые и отмеченные «не пришла» (в «Записи» → «История») не учитываются.</p>`;

  const tip = $('#ctip'), chart = $('#chart');
  const show = col => {
    const d = data[+col.dataset.i];
    $$('.bcol.hl', chart).forEach(c => c.classList.remove('hl')); col.classList.add('hl');
    tip.innerHTML = `<div class="tt">${esc(d.full)}</div>
      <div><span>Заработано</span><b>${esc(money(d.earned, cur))}</b></div>
      ${d.expected ? `<div><span>Ожидается</span><b>${esc(money(d.expected, cur))}</b></div>` : ''}
      <div><span>Записей</span><b>${d.n}</b></div>`;
    tip.classList.add('show');
    const cr = chart.getBoundingClientRect(), r = col.getBoundingClientRect();
    const x = r.left - cr.left + r.width / 2, w = tip.offsetWidth;
    tip.style.left = Math.min(Math.max(x - w / 2, 0), cr.width - w) + 'px';
  };
  chart.onmouseover = e => { const c = e.target.closest('.bcol'); if (c) show(c); };
  chart.onclick = e => { const c = e.target.closest('.bcol'); if (c) show(c); };
  chart.onmouseleave = () => { tip.classList.remove('show'); $$('.bcol.hl', chart).forEach(c => c.classList.remove('hl')); };

  app.onclick = e => {
    const p = e.target.closest('[data-period]'), sh = e.target.closest('[data-shift]');
    if (p) { incPeriod = p.dataset.period; incOffset = 0; CabIncome(st); }
    else if (sh && !sh.disabled) { incOffset = Math.min(0, incOffset + +sh.dataset.shift); CabIncome(st); }
    else if (e.target.closest('[data-exp-toggle]')) {
      expFormOpen = !expFormOpen; CabIncome(st);
      if (expFormOpen) setTimeout(() => { $('#exp').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#expf [name=amount]')?.focus(); }, 50);
    } else {
      const del = e.target.closest('[data-exp-del]');
      if (del) {
        const x = st.expenses.find(y => y.id === del.dataset.expDel);
        if (x && confirm(`Удалить расход ${money(x.amount, cur)}?`)) {
          st.expenses = st.expenses.filter(y => y.id !== x.id); save(); CabIncome(st); toast('Расход удалён');
        }
      }
    }
  };
  app.onsubmit = e => {
    if (e.target.id !== 'expf') return;
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const amount = Math.round(+f.amount);
    if (!(amount > 0)) { toast('Укажите сумму'); return; }
    st.expenses.push({ id: uid(), cat: f.cat || 'other', amount, date: f.date || todayISO(), note: (f.note || '').trim(), createdAt: Date.now() });
    expFormOpen = false; save(); CabIncome(st); toast('Расход сохранён');
  };
}

/* ---------------- КАССА: клиенты без записи ----------------
   Стилист сам добавляет клиента, который пришёл без записи:
   что сделали, за какую сумму и как оплатили. Хранится в st.walkins. */
const PAYS = [['cash', '💵', 'Наличные'], ['kaspi', '📱', 'Kaspi'], ['card', '💳', 'Карта']];
const payOf = id => PAYS.find(p => p[0] === id) || PAYS[0];
const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
let kassaDate = null, kassaDirty = false;

/** клиенты без записи в виде «записей» — чтобы считать их в доходе */
function walkinsAsBookings(st) {
  return (st.walkins || []).map(w => ({
    id: w.id, stylistId: st.id, date: w.date, time: w.time, duration: 0, price: w.price,
    serviceName: w.what, guestName: w.client || 'Без записи', guestPhone: w.phone || '',
    status: 'active', confirmed: true, walkin: true, pay: w.pay,
  }));
}

function CabKassa(st) {
  const cur = st.currency, t = todayISO();
  if (!kassaDate || kassaDate > t) kassaDate = t;
  st.walkins ||= [];
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
  const isDone = b => b.date < t || (b.date === t && toMin(b.time) + b.duration <= nowMin);
  const walk = st.walkins.filter(w => w.date === kassaDate);
  const booked = db.bookings.filter(b => b.stylistId === st.id && b.date === kassaDate && b.status === 'active' && isDone(b));
  const walkSum = walk.reduce((a, w) => a + w.price, 0);
  const bookSum = booked.reduce((a, b) => a + b.price, 0);
  const total = walkSum + bookSum;
  const count = walk.length + booked.length;
  const byPay = PAYS.map(([id, ic, name]) => [ic, name, walk.filter(w => payOf(w.pay)[0] === id).reduce((a, w) => a + w.price, 0)]).filter(x => x[2]);
  const ops = [
    ...walk.map(w => ({ ...w, kind: 'walk' })),
    ...booked.map(b => ({ id: b.id, time: b.time, what: b.serviceName, price: b.price, client: b.guestName, kind: 'book', createdAt: b.createdAt })),
  ].sort((a, b) => b.time.localeCompare(a.time) || (b.createdAt || 0) - (a.createdAt || 0));
  const isToday = kassaDate === t;
  const prev = iso(addDays(parseDate(kassaDate), -1)), next = iso(addDays(parseDate(kassaDate), 1));

  $('#cab').innerHTML = `
    <div class="panel income">
      <div class="inc-top kassa-top">
        <div class="inc-nav">
          <button class="icon-btn" data-kday="${prev}" aria-label="Предыдущий день">‹</button>
          <span>${esc(dateRel(kassaDate))}, ${esc(WD_FULL[parseDate(kassaDate).getDay()].toLowerCase())}</span>
          <button class="icon-btn" data-kday="${next}" aria-label="Следующий день" ${isToday ? 'disabled style="opacity:.25"' : ''}>›</button>
        </div>
      </div>
      <div class="hero-num">
        <span class="eyebrow">В кассе за день</span>
        <b>${esc(money(total, cur))}</b>
        <span class="muted small-text">${count} ${plural(count, 'клиент', 'клиента', 'клиентов')}</span>
      </div>
      <div class="stats">
        <div class="stat"><b>${shortMoney(walkSum)}</b><span>Без записи · ${walk.length}</span></div>
        <div class="stat"><b>${shortMoney(bookSum)}</b><span>По записи · ${booked.length}</span></div>
        <div class="stat"><b>${shortMoney(count ? Math.round(total / count) : 0)}</b><span>Средний чек, ${esc(cur)}</span></div>
      </div>
      ${byPay.length ? `<div class="kassa-pays">${byPay.map(([ic, name, sum]) => `<span>${ic} ${name} <b>${esc(money(sum, cur))}</b></span>`).join('')}</div>` : ''}
    </div>

    <div class="panel">
      <h3>Клиент без записи</h3>
      <form class="exp-form kassa-form" id="kf" autocomplete="off">
        ${st.services.length ? `<div class="field"><label>Что сделали</label><div class="exp-cats">${st.services.map(s => `
          <label class="exp-cat"><input type="checkbox" name="svc" value="${s.id}"><span>${esc(s.name)} · ${esc(money(s.price, cur))}</span></label>`).join('')}
        </div></div>` : ''}
        <div class="field"><label>${st.services.length ? 'Другое (если нет в списке)' : 'Что сделали'}</label><input class="input" name="other" maxlength="80" placeholder="Например: окрашивание корней"></div>
        <div class="row2">
          <div class="field"><label>Сумма, ${esc(cur)}</label><input class="input" name="amount" type="number" inputmode="numeric" min="1" step="1" required placeholder="0"></div>
          <div class="field"><label>Оплата</label><div class="exp-cats">${PAYS.map(([id, ic, name], i) => `
            <label class="exp-cat"><input type="radio" name="pay" value="${id}" ${i === 0 ? 'checked' : ''}><span>${ic} ${name}</span></label>`).join('')}
          </div></div>
        </div>
        <div class="row2">
          <div class="field"><label>Имя клиента (необязательно)</label><input class="input" name="client" maxlength="60"></div>
          <div class="field"><label>Телефон (необязательно)</label><input class="input" name="phone" type="tel" maxlength="25" placeholder="+7 7__ ___ __ __"></div>
        </div>
        <button class="btn btn-dark btn-block">Добавить в кассу${isToday ? '' : ` · ${esc(dateRel(kassaDate))}`}</button>
      </form>
    </div>

    <div class="panel">
      <h3>Операции за день</h3>
      ${ops.length ? `<div class="exp-list">${ops.map(o => `
        <div class="exp-row">
          <span class="exp-ic">${o.kind === 'walk' ? payOf(o.pay)[1] : '📅'}</span>
          <div class="exp-info"><b>${esc(o.what)}</b><span>${esc(o.time)} · ${esc(o.client || 'Клиент')} · ${o.kind === 'walk' ? 'без записи, ' + payOf(o.pay)[2].toLowerCase() : 'по записи'}</span></div>
          <b class="exp-sum kassa-sum">+${esc(money(o.price, cur))}</b>
          ${o.kind === 'walk' ? `<button class="exp-del" data-kdel="${o.id}" aria-label="Удалить">${I.x}</button>` : '<span></span>'}
        </div>`).join('')}</div>`
      : `<div class="hint">За этот день пока пусто. Пришёл клиент без записи — добавьте его выше.</div>`}
    </div>`;

  const form = $('#kf');
  let amountTouched = false;
  const autoAmount = () => {
    if (amountTouched) return;
    const ids = new Set($$('[name=svc]:checked', form).map(x => x.value));
    const sum = st.services.filter(s => ids.has(s.id)).reduce((a, s) => a + (+s.price || 0), 0);
    form.amount.value = sum || '';
  };
  app.oninput = e => {
    if (!e.target.closest('#kf')) return;
    kassaDirty = true;
    if (e.target.name === 'amount') amountTouched = e.target.value !== '';
  };
  app.onchange = e => { if (e.target.name === 'svc') { kassaDirty = true; autoAmount(); } };
  app.onclick = e => {
    const d = e.target.closest('[data-kday]');
    if (d && !d.disabled) { kassaDate = d.dataset.kday; kassaDirty = false; CabKassa(st); return; }
    const del = e.target.closest('[data-kdel]');
    if (del) {
      const w = st.walkins.find(x => x.id === del.dataset.kdel);
      if (w && confirm(`Удалить «${w.what}» на ${money(w.price, cur)}?`)) {
        st.walkins = st.walkins.filter(x => x.id !== w.id); save(); CabKassa(st); toast('Удалено из кассы');
      }
    }
  };
  app.onsubmit = e => {
    if (e.target.id !== 'kf') return;
    e.preventDefault();
    const fd = new FormData(form);
    const ids = new Set(fd.getAll('svc'));
    const names = st.services.filter(s => ids.has(s.id)).map(s => s.name);
    const other = String(fd.get('other') || '').trim();
    const what = [...names, other].filter(Boolean).join(' + ');
    const amount = Math.round(+fd.get('amount'));
    if (!what) { toast('Отметьте услугу или напишите, что сделали'); return; }
    if (!(amount > 0)) { toast('Укажите сумму'); form.amount.focus(); return; }
    const n = new Date();
    st.walkins.push({
      id: uid(), date: kassaDate, time: isToday ? toTime(n.getHours() * 60 + n.getMinutes()) : '12:00',
      what, price: amount, pay: fd.get('pay') || 'cash',
      client: String(fd.get('client') || '').trim(), phone: String(fd.get('phone') || '').trim(),
      createdAt: Date.now(),
    });
    kassaDirty = false; save(); CabKassa(st); toast(`+${money(amount, cur)} в кассе ✓`);
  };
}

/* ---------------- START ---------------- */
(async () => {
  if (API) { renderNav(); await pull(true); }
  if (session && (session.role !== 'stylist' || !me())) setSession(null);
  renderNav();
  route();
})();
