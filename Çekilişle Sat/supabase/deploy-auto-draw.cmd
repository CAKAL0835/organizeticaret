@echo off
chcp 65001 >nul
setlocal
rem Proje klasorune gec (supabase\functions burada aranir)
pushd "%~dp0.."
echo.
echo Otomatik cekilis fonksiyonu (auto-draw) Supabase'e yuklenecek.
echo Supabase erisim anahtari (sbp_ ile baslar) gerekir: Supabase panelinde Account ^> Access Tokens
echo.
set /p SUPABASE_ACCESS_TOKEN=Erisim anahtarini yapistirin:
if "%SUPABASE_ACCESS_TOKEN%"=="" goto hata

rem Supabase araci: once bilgisayarda hazir olan kopya kullanilir (internetten indirme gerekmez)
set "SB="
for /d %%D in ("%LOCALAPPDATA%\npm-cache\_npx\*") do if exist "%%D\node_modules\.bin\supabase.cmd" set "SB=%%D\node_modules\.bin\supabase.cmd"

if defined SB (
  call "%SB%" functions deploy auto-draw --use-api --yes --no-verify-jwt --project-ref uxgkgrmxnidxlwotefgp
) else (
  echo Supabase araci bulunamadi, indiriliyor...
  call npm cache verify >nul
  call npx --yes supabase functions deploy auto-draw --use-api --yes --no-verify-jwt --project-ref uxgkgrmxnidxlwotefgp
)
if errorlevel 1 goto hata
echo.
echo TAMAM. Simdi supabase\migrations\012_schedule_jobs.sql dosyasini SQL Editor'de calistirin.
popd
pause
exit /b 0
:hata
echo.
echo *** Yukleme basarisiz oldu. Yukaridaki hata mesajini gelistiriciye iletin. ***
popd
pause
exit /b 1
