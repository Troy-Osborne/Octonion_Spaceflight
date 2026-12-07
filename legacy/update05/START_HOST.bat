@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Node.js is required for dedicated hosting. Local co-op does not require it.
 pause
 exit /b 1
)
node host.cjs --lan
pause
