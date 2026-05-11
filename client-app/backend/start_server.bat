@echo off
title Client Backend - Port 8001
echo ============================================
echo   Custom Frame - Client Backend API
echo   Port: 8001
echo ============================================
echo.

:: Navigate to the backend directory
cd /d "%~dp0"

:: Start FastAPI with the correct port ALWAYS
uvicorn main:app --host 0.0.0.0 --port 8001 --reload

pause
