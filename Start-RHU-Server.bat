@echo off
setlocal enabledelayedexpansion
title ServerQueue System
color 0A

for /f "delims=[] tokens=2" %%a in ('ping -4 -n 1 %ComputerName% ^| findstr [') do set IP=%%a

echo ===================================================
echo      QUEUE SYSTEM - SERVER CONTROL
echo ===================================================
echo.
echo    Tell the Staff and Kiosk devices to connect to:
echo    http://!IP!:8000
echo.
echo    Shoutout to My Dearest Beloved Miss:
echo ===================================================
echo.

echo [+] Starting Reverb WebSocket Server in background...
start /B php artisan reverb:start

echo [+] Starting Laravel Server on Network...
echo.
echo All processes are running! Keep this window open.
echo To stop hosting, press Ctrl+C or close this terminal.
echo.

php artisan serve --host=0.0.0.0 --port=8000
