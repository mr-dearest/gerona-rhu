@echo off
title ServerGerona - RHU Queue System
color 0A

echo ===================================================
echo      GERONA RHU II QUEUE SYSTEM - SERVER CONTROL
echo ===================================================
echo.
echo Initializing network protocols...
echo Ensure this PC is connected to the local network (LAN/Wi-Fi).
echo.
echo Starting ServerGerona on Port 8000...
echo Keep this window open while the clinic is operating.
echo.
echo To safely shut down the server, close this window.
echo ===================================================
echo.

:: Host on 0.0.0.0 so any computer on the local network can connect via IPv4
php artisan serve --host=0.0.0.0 --port=8000

pause
