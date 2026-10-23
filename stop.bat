@echo off
title ISDEMIR - Servisleri Durdur
color 0C

echo.
echo  ============================================
echo   ISDEMIR - Servisler Durduruluyor
echo  ============================================
echo.

:: Java (Spring Boot) islemini durdur
echo [1/3] Backend durduruluyor (port 8080)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
echo [OK] Backend durduruldu.

:: Node (Vite) islemini durdur
echo [2/3] Frontend durduruluyor (port 3000)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" ^| findstr "LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
echo [OK] Frontend durduruldu.

:: PostgreSQL container'ini durdur (opsiyonel)
echo [3/3] PostgreSQL Docker container durduruluyor...
docker stop postgres-db >nul 2>&1
echo [OK] PostgreSQL durduruldu.

echo.
echo  ============================================
echo   Tum servisler durduruldu.
echo  ============================================
echo.
pause
