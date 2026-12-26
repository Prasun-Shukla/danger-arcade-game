@echo off
setlocal EnableExtensions
title DANGER - Local Launcher
cd /d "%~dp0"

set "PORT=8080"
set "URL=http://127.0.0.1:%PORT%"

echo ========================================================
echo   DANGER - Neon Arcade Arena Launcher
echo ========================================================
echo.
echo [Info] DANGER runs entirely in the browser (HTML5 Canvas/CSS/JS).
echo [Info] There is no separate backend service to start.
echo [Info] This launcher starts the local static HTTP server (frontend)
echo        and opens the game in your default browser.
echo.

rem Check if port 8080 is already listening so we don't spawn a duplicate server
netstat -ano 2>nul | findstr /R /C:":%PORT% .*LISTENING" >nul
if %ERRORLEVEL%==0 (
    echo [OK] Local server is already running at %URL%
    goto :open_browser
)

rem Pick an available static HTTP server runtime (Python preferred, Node fallback)
where python >nul 2>nul
if %ERRORLEVEL%==0 (
    echo [Starting] Static frontend server via Python on %URL% ...
    start "DANGER Server (Port %PORT%)" /MIN cmd /c "python -m http.server %PORT% --bind 127.0.0.1"
    goto :wait_for_server
)

where py >nul 2>nul
if %ERRORLEVEL%==0 (
    echo [Starting] Static frontend server via Python Launcher on %URL% ...
    start "DANGER Server (Port %PORT%)" /MIN cmd /c "py -3 -m http.server %PORT% --bind 127.0.0.1"
    goto :wait_for_server
)

where npx >nul 2>nul
if %ERRORLEVEL%==0 (
    echo [Starting] Static frontend server via Node (npx serve) on %URL% ...
    start "DANGER Server (Port %PORT%)" /MIN cmd /c "npx --yes serve -l tcp://127.0.0.1:%PORT% ."
    goto :wait_for_server
)

echo [ERROR] Could not find Python or Node.js (npx) to serve the game.
echo         Install Python 3 or Node.js, or open index.html directly.
echo.
pause
exit /b 1

:wait_for_server
set /a TRIES=0
:wait_loop
set /a TRIES+=1
netstat -ano 2>nul | findstr /R /C:":%PORT% .*LISTENING" >nul
if %ERRORLEVEL%==0 (
    echo [OK] Server is live at %URL%
    goto :open_browser
)
if %TRIES% GEQ 12 (
    echo [WARN] Server took longer than expected to bind port %PORT%.
    echo        Check the minimized "DANGER Server (Port %PORT%)" window if it fails to load.
    goto :open_browser
)
ping -n 2 127.0.0.1 >nul
goto :wait_loop

:open_browser
echo [Opening] %URL%
if not defined DANGER_NO_BROWSER (
    start "" "%URL%"
)
echo.
echo Tip: Hard-refresh with Ctrl + F5 if you just updated the game files.
echo Tip: Close the "DANGER Server (Port %PORT%)" window (or press Ctrl+C inside it) to stop.
echo.
if not defined DANGER_NO_PAUSE (
    timeout /t 4 >nul
)
exit /b 0
