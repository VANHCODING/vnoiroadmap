@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Can cai Node.js 22.12 tro len de chay PyRoad.
  pause
  exit /b 1
)
node -e "fetch('http://127.0.0.1:5173/',{signal:AbortSignal.timeout(1500)}).then(r=>r.text()).then(s=>process.exit(s.includes('PyRoad')?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
  start "" "http://127.0.0.1:5173/"
  exit /b 0
)
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
if not exist "dist\index.html" (
  call npm.cmd run build
  if errorlevel 1 goto failed
)
call npm.cmd start -- --open
if errorlevel 1 goto failed
exit /b 0
:failed
echo Khong mo duoc PyRoad. Xem thong bao phia tren.
pause
exit /b 1
