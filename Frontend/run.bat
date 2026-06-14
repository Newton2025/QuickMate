@echo off
echo ============================================
echo   QuickMate Frontend - Dev Server
echo ============================================
echo.

:: Check if node_modules exists
if not exist "node_modules" (
    echo [!] node_modules not found. Running setup first...
    echo.
    call setup.bat
    if %ERRORLEVEL% neq 0 exit /b 1
)

echo Starting development server...
echo Press Ctrl+C to stop.
echo.
npm run dev
