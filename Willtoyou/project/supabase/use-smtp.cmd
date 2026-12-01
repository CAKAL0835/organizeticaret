@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0.."

echo.
echo ==============================================
echo   WillToYou - e-posta gonderimi (SMTP)
echo ==============================================
echo.
echo Uygulamanin kendi e-postalari (teslimat, uyari, yonetici kodu) bu hesaptan gider.
echo Sifre yalnizca Supabase'e sir olarak kaydedilir; dosyaya yazilmaz.
echo.
set SMTPHOST=mail.organizeticaret.com
set SMTPPORT=465
set SMTPUSER=info@organizeticaret.com
set /p SMTPPASS=info@organizeticaret.com hesabinin sifresi:
if "%SMTPPASS%"=="" goto hata
set /p FROMNAME=Gonderen adi [bos birakirsaniz WillToYou]:
if "%FROMNAME%"=="" set FROMNAME=WillToYou

echo.
echo 1/2  Ayarlar Supabase'e kaydediliyor...
call npx.cmd --yes supabase@2 secrets set SMTP_HOST=%SMTPHOST% SMTP_PORT=%SMTPPORT% SMTP_USER=%SMTPUSER% "SMTP_PASS=%SMTPPASS%" "EMAIL_FROM=%FROMNAME% <%SMTPUSER%>" --project-ref wjoymbjnixcqtweipnxc
if errorlevel 1 goto hata
set SMTPPASS=

echo.
echo 2/2  Fonksiyonlar guncelleniyor...
call "%~dp0_deploy-functions.cmd"
if errorlevel 1 goto hata

echo.
echo ==============================================
echo   TAMAM!
echo ==============================================
echo.
echo Simdi uygulamada: Guvenlik sayfasi ^> "Test e-postasi gonder".
echo Gelen kutunuzu ^(ve istenmeyenler klasorunu^) kontrol edin.
echo.
pause
exit /b 0

:hata
echo.
echo *** Bir adim basarisiz oldu. Yukaridaki hata mesajini gelistiriciye iletin. ***
echo.
pause
exit /b 1
