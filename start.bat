@echo off
title ISDEMIR - Stok Yonetim Sistemi
color 0A

echo.
echo  ============================================
echo   ISDEMIR - Stok Yonetim Sistemi Baslatiliyor
echo  ============================================
echo.

:: Proje dizini
set PROJECT_DIR=%~dp0

:: 1) Docker PostgreSQL kontrolu ve baslatma
echo [1/3] PostgreSQL (Docker) kontrol ediliyor...
docker inspect postgres-db >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] postgres-db container'i bulunamadi. Olusturuluyor...
    docker run -d --name postgres-db -e POSTGRES_USER=admin -e POSTGRES_PASSWORD=admin -e POSTGRES_DB=stokdb -p 5432:5432 postgres:16
    echo      Container olusturuldu, baslatiliyor...
    timeout /t 5 /nobreak >nul
) else (
    :: Container var ama calisiyor mu?
    docker ps --filter "name=postgres-db" --filter "status=running" -q > nul 2>&1
    for /f %%i in ('docker ps --filter "name=postgres-db" --filter "status=running" -q') do set RUNNING=%%i
    if not defined RUNNING (
        echo      Container durdurulmus, yeniden baslatiliyor...
        docker start postgres-db
        timeout /t 3 /nobreak >nul
    )
)
echo [OK] PostgreSQL hazir (localhost:5432)
echo.

:: 2) Backend baslat
echo [2/3] Spring Boot Backend baslatiliyor (port 8080)...
cd /d "%PROJECT_DIR%stok"
start "ISDEMIR-Backend" cmd /k "title ISDEMIR Backend (8080) && mvnw.cmd spring-boot:run"
echo [OK] Backend baslatildi.
echo.

:: Backend'in hazir olmasini bekle
echo      Backend hazir olana kadar bekleniyor (15 sn)...
timeout /t 15 /nobreak >nul

:: 3) Frontend baslat
echo [3/3] React Frontend baslatiliyor (port 3000)...
cd /d "%PROJECT_DIR%stok-frontend"
start "ISDEMIR-Frontend" cmd /k "title ISDEMIR Frontend (3000) && npm run dev"
echo [OK] Frontend baslatildi.
echo.

:: Tarayici ac
timeout /t 3 /nobreak >nul
echo Tarayici aciliyor...
start http://localhost:3000

echo.
echo  ============================================
echo   Tum servisler baslatildi!
echo  ============================================
echo.
echo   PostgreSQL: localhost:5432 (Docker: postgres-db)
echo   Backend:    http://localhost:8080
echo   Frontend:   http://localhost:3000
echo.
echo   Kapatmak icin stop.bat calistirin
echo   veya her pencereyi CTRL+C ile kapatin.
echo  ============================================
echo.
pause
