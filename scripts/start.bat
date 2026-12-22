@echo off
setlocal
cd /d "%~dp0.."
where java >nul 2>nul || (echo Java 21 is not installed. & goto :fail)
where mvn >nul 2>nul || (echo Maven is not installed. & goto :fail)
where npm >nul 2>nul || (echo Node.js is not installed. & goto :fail)

if not exist frontend\node_modules (
  pushd frontend
  call npm ci || (popd & goto :fail)
  popd
)
pushd frontend
call npm run build || (popd & goto :fail)
popd

echo Starting. Open http://localhost:8080 after "Started CounterApplication" appears.
pushd backend
call mvn -q spring-boot:run || (popd & goto :fail)
popd
exit /b 0

:fail
echo.
echo The application did not start. See the message above.
pause
exit /b 1
