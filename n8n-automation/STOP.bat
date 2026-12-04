@echo off
setlocal
title HANS n8n - Dung
cd /d "%~dp0"

where docker >nul 2>nul
if errorlevel 1 (
  echo Chua cai Docker - khong co gi de dung.
  pause
  exit /b 0
)

echo Dang dung n8n HANS...
docker compose down
if errorlevel 1 (
  echo [LOI] Khong dung duoc. Hay mo Docker Desktop roi thu lai.
  pause
  exit /b 1
)

echo.
echo Da dung n8n. Du lieu ^(tai khoan, workflow, credentials^) van duoc giu
echo trong volume "hans_n8n_data". Chay START.bat de mo lai.
echo.
pause
