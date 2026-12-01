@echo off
rem Fonksiyonlari derleyip Supabase'e yayinlar. deploy-engine.cmd ve use-smtp.cmd tarafindan cagrilir.
setlocal
cd /d "%~dp0.."

set DEPLOY=%TEMP%\wty-deploy
if exist "%DEPLOY%" rmdir /s /q "%DEPLOY%"
mkdir "%DEPLOY%\supabase\functions"
copy /y "supabase\config.toml" "%DEPLOY%\supabase\config.toml" >nul

for %%F in (engine-tick engine-watch report-error get-delivery death-check send-test-email delete-account admin-code form paytr-token paytr-callback paytr-return subscription-renew geo) do call npx.cmd --yes esbuild "supabase\functions\%%F\index.ts" --bundle --format=esm --platform=neutral --external:npm:* --outfile="%DEPLOY%\supabase\functions\%%F\index.ts" --log-level=warning
if errorlevel 1 exit /b 1

pushd "%DEPLOY%"
call npx.cmd --yes supabase@2 functions deploy --project-ref wjoymbjnixcqtweipnxc --use-api
set DEPLOYERR=%errorlevel%
popd
exit /b %DEPLOYERR%
