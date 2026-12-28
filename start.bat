@echo off
setlocal
cd /d "%~dp0"
title Xuong video

where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Cai ban 24 tai https://nodejs.org roi chay lai.
  goto loi
)
node -e "process.exit(require('module').registerHooks?0:1)"
if errorlevel 1 (
  echo Node.js qua cu. Can ban 24 tro len: https://nodejs.org
  goto loi
)

if not exist ".venv\Scripts\python.exe" (
  echo Dang tao moi truong Python...
  py -3.11 -m venv .venv 2>nul || python -m venv .venv
)
if not exist ".venv\Scripts\python.exe" (
  echo Chua co Python. Cai ban 3.11 tai https://www.python.org roi chay lai.
  goto loi
)
".venv\Scripts\python.exe" may_nha\cai.py
if errorlevel 1 goto loi

if /i "%~1"=="--cai" exit /b 0
node may_nha\may_chu.mjs --mo
if errorlevel 1 goto loi
exit /b 0

:loi
echo.
pause
exit /b 1
