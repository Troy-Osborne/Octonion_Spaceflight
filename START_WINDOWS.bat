@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js was not found. Opening standalone single-player instead.
 echo Install Node.js to use the launcher, local updates and phone controllers.
 start "" "%~dp0game\PLAY.html"
 pause
 exit /b 0
)
node host.cjs
if errorlevel 1 pause
