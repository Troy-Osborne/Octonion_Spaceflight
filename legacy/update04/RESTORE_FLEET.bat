@echo off
cd /d "%~dp0"
py -3 restore_fleet.py
if errorlevel 1 goto failed
start "" "%~dp0PLAY.html"
exit /b 0
:failed
echo Restoration failed. Install Python 3 or use the original offline ZIP.
pause
exit /b 1
