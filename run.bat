@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   QuickMate - Starting Full Stack
echo ============================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed. Run setup.bat after installing Node.js.
    pause
    exit /b 1
)

if not exist "Backend\node_modules" (
    echo [!] Backend dependencies missing. Running setup...
    call setup.bat
    if %ERRORLEVEL% neq 0 exit /b 1
)

if not exist "Frontend\node_modules" (
    echo [!] Frontend dependencies missing. Running setup...
    call setup.bat
    if %ERRORLEVEL% neq 0 exit /b 1
)

if not exist "Backend\.env" (
    if exist "Backend\.env.example" (
        copy "Backend\.env.example" "Backend\.env" >nul
        echo [OK] Created Backend\.env
    )
)

echo Starting Backend  (http://localhost:3000) ...
start "QuickMate Backend" cmd /k pushd "%~dp0Backend" ^& npm start

timeout /t 2 /nobreak >nul

echo Starting Frontend (http://localhost:5173) ...
start "QuickMate Frontend" cmd /k pushd "%~dp0Frontend" ^& npm run dev

echo.
echo ============================================
echo   QuickMate is running!
echo.
echo   Backend API:  http://localhost:3000/api/health
echo   Frontend App: http://localhost:5173
echo.
echo   Dev OTP: 123456  (when DEV_OTP_MODE=true)
echo.
echo   Close the Backend / Frontend windows to stop.
echo ============================================
echo.
pause
endlocal
