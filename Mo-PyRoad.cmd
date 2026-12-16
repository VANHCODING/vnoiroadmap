@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Can cai Node.js 22.12 tro len de chay PyRoad.
  pause
  exit /b 1
)
if not exist "site\app.js" (
  echo Thieu thu muc site. Chay npm ci va npm run build de tao lai.
  pause
  exit /b 1
)
node scripts\start.mjs --open
if errorlevel 1 pause
