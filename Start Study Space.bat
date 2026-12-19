@echo off
setlocal
cd /d "%~dp0"
py -3 -c "import sys;assert sys.version_info >= (3,9)" 2>nul
if not errorlevel 1 (
 py -3 start.py
 if errorlevel 1 pause
 exit /b
)
python -c "import sys;assert sys.version_info >= (3,9)" 2>nul
if not errorlevel 1 (
 python start.py
 if errorlevel 1 pause
 exit /b
)
echo Install Python 3.9 or later from https://www.python.org/downloads/ and reopen this file.
pause
