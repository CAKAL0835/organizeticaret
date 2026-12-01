@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

rem Kullanim:  build-all.cmd [aab|apk|debug]   (varsayilan: aab)
rem Kullanici ve yonetim uygulamalarini art arda derler; ciktilar CIKTI\ klasorundedir.
set MODE=%1
if "%MODE%"=="" set MODE=aab
set NOPAUSE=1

call build-android.cmd user %MODE%
if errorlevel 1 goto hata
call build-android.cmd admin %MODE%
if errorlevel 1 goto hata

echo.
echo ==============================================
echo   Her iki uygulama da derlendi. Dosyalar: CIKTI\
echo ==============================================
dir /b CIKTI
pause
exit /b 0

:hata
echo.
echo *** Derleme basarisiz oldu. Yukaridaki hata mesajina bakin. ***
pause
exit /b 1
