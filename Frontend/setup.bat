@echo off
echo ============================================
echo   QuickMate Frontend - Setup
echo ============================================
echo.

:: Check for Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js found: 
node --version

:: Check for npm
where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm is not installed or not in PATH.
    pause
    exit /b 1
)

echo [OK] npm found:
npm --version
echo.

:: Install dependencies
echo Installing dependencies...
echo.
npm install

if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] npm install failed. Please check the errors above.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   Setup complete!
echo   Run 'run.bat' to start the dev server.
echo ============================================
echo.
pause
