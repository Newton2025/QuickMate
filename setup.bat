@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   QuickMate - Full Stack Setup
echo ============================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js:
node --version
echo [OK] npm:
npm --version
echo.

echo --------------------------------------------
echo   Backend - installing dependencies
echo --------------------------------------------
cd Backend
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env" >nul
        echo [OK] Created Backend\.env from .env.example
    )
)
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Backend npm install failed.
    cd ..
    pause
    exit /b 1
)
cd ..
echo.

echo --------------------------------------------
echo   Frontend - installing dependencies
echo --------------------------------------------
cd Frontend
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Frontend npm install failed.
    cd ..
    pause
    exit /b 1
)
cd ..
echo.

echo ============================================
echo   Setup complete!
echo   Run 'run.bat' to start Backend + Frontend.
echo ============================================
echo.
pause
endlocal
