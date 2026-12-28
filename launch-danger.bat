@echo off
setlocal EnableExtensions
title DANGER - Local Launcher
cd /d "%~dp0"

rem ========================================================================
rem  MAINTENANCE REMINDER:
rem    Whenever ports, environment variables (PORT, HOST, DANGER_WS_URL),
rem    npm dependencies (such as "ws"), or server entry files change,
rem    update this script (launch-danger.bat) and README.md together.
rem ========================================================================

if not defined PORT set "PORT=8080"
if not defined HOST set "HOST=0.0.0.0"
set "URL=http://127.0.0.1:%PORT%"
set "WS_URL=ws://localhost:%PORT%"
set "HEALTH_URL=%URL%/health"

echo ========================================================
echo   DANGER - Neon Arcade Arena Launcher
echo ========================================================
echo   Bind Address : %HOST%:%PORT%
echo   HTTP Preview : %URL%
echo   WebSocket 1v1: %WS_URL%
echo ========================================================
echo.

rem 1. Verify Node.js is installed
where node >nul 2>nul
if errorlevel 1 goto :missing_node

rem 2. Ensure "ws" dependency is installed inside local node_modules
if exist "node_modules\ws\package.json" goto :check_server_file
where npm >nul 2>nul
if errorlevel 1 goto :missing_npm
echo [Setup] Installing "ws" into local node_modules ...
call npm install --prefix "%CD%" --no-save --no-audit --no-fund ws
if errorlevel 1 goto :ws_install_failed
if not exist "node_modules\ws\package.json" goto :ws_install_failed
echo [OK] Installed "ws".
echo.

:check_server_file
if not exist "server.js" goto :missing_server

rem 3. Check for existing listener / port conflict on %PORT%
netstat -ano 2>nul | findstr /R /C:":%PORT% .*LISTENING" >nul
if errorlevel 1 goto :start_server

powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri '%HEALTH_URL%' -TimeoutSec 2; if ($r.StatusCode -eq 200 -and $r.Content -match 'danger-unified-server') { exit 0 } else { exit 2 } } catch { exit 2 }" >nul 2>nul
if not errorlevel 1 (
    echo [OK] DANGER unified HTTP + WebSocket server is already running on port %PORT%.
    goto :open_browser
)

echo [CONFLICT] Port %PORT% is already in use by another process!
powershell -NoProfile -Command "$c = Get-NetTCPConnection -LocalPort %PORT% -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1; if ($c) { $p = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue; Write-Host ('           PID: ' + $c.OwningProcess + ' (' + $(if ($p) { $p.ProcessName } else { 'unknown' }) + ')'); Write-Host ('           Stop it with: taskkill /PID ' + $c.OwningProcess + ' /F') }"
echo.
echo            After stopping that process, re-run launch-danger.bat.
echo            Or launch on a different port with: set PORT=8081 ^&^& launch-danger.bat
echo            (Note: if changing port, also set window.DANGER_WS_URL to match.)
echo.
if not defined DANGER_NO_PAUSE pause
exit /b 1

:start_server
echo [Starting] DANGER unified server on %URL% and %WS_URL% ...
start "DANGER Server (Port %PORT%)" /MIN cmd /c "set PORT=%PORT%&& set HOST=%HOST%&& node server.js || pause"

set /a TRIES=0
:wait_loop
set /a TRIES+=1
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri '%HEALTH_URL%' -TimeoutSec 1; if ($r.StatusCode -eq 200 -and $r.Content -match 'danger-unified-server') { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>nul
if not errorlevel 1 (
    echo [OK] Server is live:
    echo      Preview : %URL%
    echo      WS 1v1  : %WS_URL%
    goto :open_browser
)
if %TRIES% GEQ 16 (
    echo [WARN] Server took longer than expected to respond on port %PORT%.
    echo        Check the minimized "DANGER Server (Port %PORT%)" window for details.
    if not defined DANGER_NO_PAUSE pause
    exit /b 1
)
ping -n 2 127.0.0.1 >nul
goto :wait_loop

:open_browser
echo.
echo [Opening] %URL%
if not defined DANGER_NO_BROWSER (
    start "" "%URL%"
)
echo.
echo Tip: Hard-refresh with Ctrl + F5 if you just updated the game files.
echo Tip: Close the "DANGER Server (Port %PORT%)" window (or press Ctrl+C inside it) to stop.
echo.
if not defined DANGER_NO_PAUSE timeout /t 4 >nul
exit /b 0

:missing_node
echo [ERROR] Node.js was not found on PATH.
echo         Install Node.js LTS from https://nodejs.org and re-run this script.
echo.
if not defined DANGER_NO_PAUSE pause
exit /b 1

:missing_npm
echo [ERROR] npm was not found on PATH, so "ws" cannot be installed automatically.
echo         Reinstall Node.js with npm included, then re-run this script.
echo.
if not defined DANGER_NO_PAUSE pause
exit /b 1

:ws_install_failed
echo [ERROR] Failed to install "ws" into "%CD%\node_modules\ws".
echo         Check your internet connection or run: npm install --prefix "%CD%" --no-save ws
echo.
if not defined DANGER_NO_PAUSE pause
exit /b 1

:missing_server
echo [ERROR] Missing server.js in "%CD%".
echo.
if not defined DANGER_NO_PAUSE pause
exit /b 1
