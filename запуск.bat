@echo off
chcp 65001 >nul
title Lumiere
cd /d "%~dp0"
python server.py
pause
