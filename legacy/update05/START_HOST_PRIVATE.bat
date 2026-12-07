@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js first, or use START_LOCAL.bat without installing anything.
 pause
 exit /b 1
)
node host.cjs
pause
