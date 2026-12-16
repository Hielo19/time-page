@echo off
setlocal
cd /d "%~dp0.." || exit /b 1
set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node.exe"
if not exist "node_modules\vite\bin\vite.js" (
  echo Vite is missing. Run pnpm install in the project directory.
  pause
  exit /b 1
)
if not exist "dist\index.html" (
  echo No production build found. Run pnpm build in the project directory.
  pause
  exit /b 1
)
echo Previewing the current dist build. Press Ctrl+C to stop.
"%NODE_EXE%" "node_modules\vite\bin\vite.js" preview --host 127.0.0.1 --port 4173 --strictPort
if errorlevel 1 pause
