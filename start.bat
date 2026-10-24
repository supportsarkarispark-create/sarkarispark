@echo off
title Sarkari Spark - Start Project
echo ===================================================
echo       Starting Sarkari Spark Application
echo ===================================================
echo.

cd /d "%~dp0"

:: Ensure Node.js is in PATH
set "PATH=%PATH%;C:\Program Files\nodejs"

:: Ensure MongoDB service is started
sc query MongoDB | find "RUNNING" >nul 2>&1
if %errorlevel% neq 0 (
    echo Starting MongoDB service...
    net start MongoDB >nul 2>&1
)

echo [1/3] Starting Backend API Server (Port 5000)...
start "Sarkari Spark - Backend (Port 5000)" cmd /k "cd /d "%~dp0backend" && node server.js"

echo [2/3] Starting Frontend Next.js Server (Port 3000)...
start "Sarkari Spark - Frontend (Port 3000)" cmd /k "cd /d "%~dp0frontend" && npm.cmd run dev"

echo [3/3] Initializing servers... Please wait 5 seconds...
timeout /t 5 /nobreak >nul

echo Opening browser at http://localhost:3000...
start "" "http://localhost:3000"

echo.
echo ===================================================
echo   Project started successfully!
echo   Frontend Website: http://localhost:3000
echo   Backend API:      http://localhost:5000
echo.
echo   NOTE: Keep the Backend and Frontend command windows open!
echo         You can minimize them.
echo ===================================================
pause
