@echo off
rem Starts Harbor Server on Windows. Close this window to stop it.
setlocal
cd /d "%~dp0"
title Harbor Server

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. Install it with this command, then open this file again:
  echo.
  echo   winget install OpenJS.NodeJS.LTS
  echo.
  pause
  exit /b 1
)

where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo ffmpeg is missing, so many videos will not play. Install it with this command,
  echo then close this window and open this file again:
  echo.
  echo   winget install Gyan.FFmpeg
  echo.
)

if not exist "node_modules\ws" (
  echo Getting ready for the first start...
  call npm ci --omit=dev --ignore-scripts --no-fund --no-audit
  if errorlevel 1 (
    echo That did not work. Check the internet connection and try again.
    pause
    exit /b 1
  )
)

node src\main.js
echo.
echo Harbor Server has stopped.
pause
