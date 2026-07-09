@echo off
if "%~1"=="" (
    echo Usage: push.bat ^<branch-name^> ^<commit-message^>
    exit /b 1
)
if "%~2"=="" (
    echo Usage: push.bat ^<branch-name^> ^<commit-message^>
    exit /b 1
)

git checkout -b "%~1" 2>nul || git checkout "%~1"
git add .
git commit -m "%~2"
git push -u origin "%~1"
