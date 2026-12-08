@echo off
cd /d "%~dp0"
node test.cjs
if errorlevel 1 goto failed
node test_observatory.cjs
if errorlevel 1 goto failed
node test_living.cjs
if errorlevel 1 goto failed
node test_story.cjs
if errorlevel 1 exit /b 1
node test_region.cjs
if errorlevel 1 exit /b 1
node test_geometry.cjs
if errorlevel 1 goto failed
echo ALL GAME CHECKS PASSED
pause
exit /b 0
:failed
echo GAME CHECK FAILED
pause
exit /b 1
