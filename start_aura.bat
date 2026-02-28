@echo off
echo.
echo ========================================
echo   AURA - Koenigsegg Agera RS Experience
echo ========================================
echo.

if not exist "node_modules" (
    echo Installing dependencies...
    call npm init -y >nul 2>&1
    call npm install express
)

echo.
echo Launching Server...
start http://localhost:3001
node server.js
pause
