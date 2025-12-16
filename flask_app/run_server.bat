@echo off
title DayCraft Flask Server
echo ===================================================
echo   DayCraft Portal - Flask Backend (Real App)
echo ===================================================
echo.

:: 1. Check Python
echo [1/3] Checking Python Environment...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed.
    echo Please install it from python.org and try again.
    pause
    exit /b
)
echo OK.

:: 2. Install Flask
echo.
echo [2/3] Verifying Flask...
pip show flask >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing Flask...
    pip install flask
) else (
    echo Flask is installed.
)

:: 3. Run
echo.
echo [3/3] Launching Server...
echo.
echo IMPORTANT: creating a new session. 
echo If 'npx http-server' is running, this might fail.
echo If it fails, close the other window!
echo.
echo Open http://localhost:5000 in your browser.
echo.
python app.py
pause
