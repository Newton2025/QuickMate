@echo off
echo ========================================
echo   QuickMate AI Service
echo ========================================

if not exist "venv" (
    echo [!] Virtual environment not found.
    echo [!] Run setup first:
    echo     py -3.11 -m venv venv
    echo     venv\Scripts\activate
    echo     pip install -r requirements.txt
    exit /b 1
)

call venv\Scripts\activate
echo [*] Starting AI service on port 8000...
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
