@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   QuickMate - Full Stack Setup
echo ============================================
echo.

:: Check Node.js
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

:: Check Python
where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Python is not installed or not in PATH.
    echo AI service will not be available.
    echo Install Python 3.10+ from https://python.org/
    echo.
    set PYTHON_AVAILABLE=0
) else (
    echo [OK] Python:
    python --version
    echo.
    set PYTHON_AVAILABLE=1
)

:: Backend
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
echo [OK] Backend dependencies installed.
cd ..
echo.

:: Frontend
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
echo [OK] Frontend dependencies installed.
cd ..
echo.

:: AI Service
if %PYTHON_AVAILABLE%==1 (
    echo --------------------------------------------
    echo   AI Service - setting up Python environment
    echo --------------------------------------------
    cd AI
    if not exist "venv" (
        echo Creating virtual environment...
        python -m venv venv
        if %ERRORLEVEL% neq 0 (
            echo [ERROR] Failed to create virtual environment.
            cd ..
            pause
            exit /b 1
        )
        echo [OK] Virtual environment created.
    ) else (
        echo [OK] Virtual environment already exists.
    )

    echo Installing Python dependencies...
    call venv\Scripts\activate.bat
    pip install -r requirements.txt --quiet
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] pip install failed.
        call deactivate
        cd ..
        pause
        exit /b 1
    )
    call deactivate
    echo [OK] AI dependencies installed.
    cd ..
    echo.
)

echo ============================================
echo   Setup complete!
echo.
echo   Run 'run.bat' to start all services:
echo     - Backend  (http://localhost:3000)
echo     - Frontend (http://localhost:5173)
if %PYTHON_AVAILABLE%==1 (
    echo     - AI       (http://localhost:5000)
)
echo ============================================
echo.
pause
endlocal
