@echo off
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

:: Write temp launcher scripts with absolute paths
set "QM_ROOT=%~dp0"

> "%TEMP%\qm_backend.bat" (
echo @echo off
echo cd /d "%QM_ROOT%Backend"
echo npm start
echo pause
)

> "%TEMP%\qm_frontend.bat" (
echo @echo off
echo cd /d "%QM_ROOT%Frontend"
echo npm run dev
echo pause
)

echo Starting Backend  (http://localhost:3000) ...
start "QuickMate Backend" "%TEMP%\qm_backend.bat"

timeout /t 2 /nobreak >nul

echo Starting Frontend (http://localhost:5173) ...
start "QuickMate Frontend" "%TEMP%\qm_frontend.bat"

timeout /t 1 /nobreak >nul

:: Start AI Service if Python + venv exist
where python >nul 2>nul
if %ERRORLEVEL% neq 0 goto :no_python

if not exist "AI\venv\Scripts\activate.bat" goto :no_venv

> "%TEMP%\qm_ai.bat" (
echo @echo off
echo cd /d "%QM_ROOT%AI"
echo call venv\Scripts\activate.bat
echo python app.py
echo pause
)

echo Starting AI Service (http://localhost:5000) ...
start "QuickMate AI" "%TEMP%\qm_ai.bat"
goto :done

:no_venv
echo [!] AI venv not found. Run setup.bat to create it.
goto :done

:no_python
echo [!] Python not found. Skipping AI service.
goto :done

:done
echo.
echo ============================================
echo   QuickMate is running!
echo.
echo   Backend API:  http://localhost:3000/api/health
echo   Frontend App: http://localhost:5173
echo   AI Service:   http://localhost:5000/health
echo.
echo   Socket.IO:    ws://localhost:3000
echo.
echo   Close the terminal windows to stop services.
echo ============================================
echo.
pause
