@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0.."

echo.
echo ==============================================
echo   WillToYou - teslimat motoru kurulumu
echo ==============================================
echo.
echo 1/4  Supabase hesabina giris yapiliyor.
echo      Tarayicida bir onay sayfasi acilacak; onaylayin.
echo.
call npx.cmd --yes supabase@2 login
if errorlevel 1 goto hata

echo.
echo 2/4  Bilgileri girin.
echo.
set SMTPHOST=mail.organizeticaret.com
set SMTPPORT=465
set SMTPUSER=info@organizeticaret.com
set /p SMTPPASS=info@organizeticaret.com hesabinin sifresi:
if "%SMTPPASS%"=="" goto hata
set /p APPURL=Uygulamanin yayin adresi [bos birakirsaniz http://localhost:5173]:
if "%APPURL%"=="" set APPURL=http://localhost:5173
for /f %%i in ('powershell -NoProfile -Command "-join ((1..24) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) })"') do set CRON=%%i

echo.
echo 3/4  Gizli anahtarlar Supabase'e kaydediliyor.
call npx.cmd --yes supabase@2 secrets set SMTP_HOST=%SMTPHOST% SMTP_PORT=%SMTPPORT% SMTP_USER=%SMTPUSER% "SMTP_PASS=%SMTPPASS%" "EMAIL_FROM=WillToYou <%SMTPUSER%>" CRON_SECRET=%CRON% APP_URL=%APPURL% --project-ref wjoymbjnixcqtweipnxc
if errorlevel 1 goto hata

echo.
echo 4/4  Fonksiyonlar derlenip yayinlaniyor.
call "%~dp0_deploy-functions.cmd"
if errorlevel 1 goto hata

rem Zamanlayici SQL'ini panoya kopyala
set SQLFILE=%TEMP%\wty-cron.sql
echo select cron.schedule^('willtoyou-engine', '0 * * * *', $$> "%SQLFILE%"
echo   select net.http_post^(>> "%SQLFILE%"
echo     url := 'https://wjoymbjnixcqtweipnxc.supabase.co/functions/v1/engine-tick',>> "%SQLFILE%"
echo     headers := jsonb_build_object^('Content-Type', 'application/json', 'x-cron-secret', '%CRON%'^),>> "%SQLFILE%"
echo     body := '{}'::jsonb>> "%SQLFILE%"
echo   ^);>> "%SQLFILE%"
echo $$^);>> "%SQLFILE%"
clip < "%SQLFILE%"

echo.
echo ==============================================
echo   TAMAM! Fonksiyonlar yayinlandi.
echo ==============================================
echo.
echo Son adim: zamanlayici. Supabase ^> SQL Editor'u acin,
echo ctrl+V ile yapistirip Run'a basin ^(SQL panoya kopyalandi^).
echo ^(Once Database ^> Extensions bolumunden pg_cron ve pg_net'i acin.^)
echo.
echo Bu pencerede gorunen CRON_SECRET: %CRON%
echo ^(Not alin; test ederken lazim olacak.^)
echo.
pause
exit /b 0

:hata
echo.
echo *** Bir adim basarisiz oldu. Yukaridaki hata mesajini gelistiriciye iletin. ***
echo.
pause
exit /b 1
