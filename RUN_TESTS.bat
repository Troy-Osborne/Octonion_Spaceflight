@echo off
cd /d "%~dp0"
node game\test.cjs
if errorlevel 1 goto failed
node game\test_observatory.cjs
if errorlevel 1 goto failed
node game\test_living.cjs
if errorlevel 1 goto failed
node game\test_geometry.cjs
if errorlevel 1 goto failed
node game\test_story.cjs
if errorlevel 1 goto failed
node game\test_region.cjs
if errorlevel 1 goto failed
node test.cjs
if errorlevel 1 goto failed
node test_crew.cjs
if errorlevel 1 goto failed
where swipl >nul 2>nul
if errorlevel 1 (
  echo Dedicated universe tests skipped: install SWI-Prolog to run them.
) else (
  node --test dedicated/test.cjs
  if errorlevel 1 goto failed
)
echo ALL CORE AND HOST TESTS PASSED
pause
exit /b 0
:failed
echo TEST FAILED - copy this output for debugging.
pause
exit /b 1
