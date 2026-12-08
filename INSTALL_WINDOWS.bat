@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -File "%~dp0INSTALL_WINDOWS.ps1"
if errorlevel 1 echo Installation failed. See messages above.
pause
