@echo off
setlocal
title HANS n8n - Khoi dong
cd /d "%~dp0"

echo ==================================================
echo   HANS - He thong tu dong hoa n8n (Community Edition)
echo ==================================================
echo.

where docker >nul 2>nul
if errorlevel 1 (
  echo [LOI] Chua cai Docker Desktop.
  echo Tai mien phi tai: https://www.docker.com/products/docker-desktop/
  echo Cai xong, mo Docker Desktop roi chay lai START.bat.
  start "" "https://www.docker.com/products/docker-desktop/"
  goto :fail
)

docker info >nul 2>nul
if not errorlevel 1 goto :dockerok
echo [!] Docker Desktop chua chay. Dang thu mo Docker Desktop...
if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
echo Dang cho Docker san sang (toi da 3 phut)...
set /a tries=0
:waitdocker
timeout /t 5 /nobreak >nul
docker info >nul 2>nul
if not errorlevel 1 goto :dockerok
set /a tries+=1
if %tries% lss 36 goto :waitdocker
echo [LOI] Docker van chua san sang. Hay mo Docker Desktop thu cong roi chay lai.
goto :fail
:dockerok

if not exist ".env" (
  copy /y ".env.example" ".env" >nul
  echo Da tao file cau hinh .env tu .env.example
)

set "PORT=5679"
for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
  if /i "%%A"=="HANS_N8N_PORT" set "PORT=%%B"
)

echo Dang tai va khoi dong n8n ^(lan dau co the mat vai phut^)...
docker compose up -d
if errorlevel 1 (
  echo [LOI] Khong khoi dong duoc. Xem chi tiet: docker compose logs
  goto :fail
)

echo Dang cho n8n san sang tai http://localhost:%PORT% ...
set /a tries=0
:waitn8n
timeout /t 3 /nobreak >nul
curl -s -o nul -f "http://localhost:%PORT%/healthz" && goto :ready
set /a tries+=1
if %tries% lss 60 goto :waitn8n
echo [!] n8n khoi dong cham hon du kien. Thu mo trinh duyet sau it phut.
echo     Xem log: docker compose logs hans-n8n
goto :open

:ready
echo.
echo n8n DA SAN SANG!
:open
echo   Dia chi: http://localhost:%PORT%
echo   Lan dau: tao tai khoan quan tri (chi luu tren may nay).
echo   Workflow "HANS - DEMO an toan" chay duoc ngay, khong can cau hinh.
echo   Workflow that dang TAT - xem README.md de ket noi credentials.
echo.
start "" "http://localhost:%PORT%"
pause
exit /b 0

:fail
echo.
pause
exit /b 1
