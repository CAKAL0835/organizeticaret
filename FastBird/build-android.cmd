@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
cd /d "%~dp0"

rem Kullanim:  build-android.cmd [all|aab|apk]      (varsayilan: all = APK + AAB)
rem Her sey bu klasorde yapilir; kopya yoktur. Proje yolu uzun/bosluklu oldugu icin (Windows 260
rem karakter siniri, CMake/ninja) klasore gecici olarak kisa bir surucu harfi (subst) takilir.

set MODE=%1
if "%MODE%"=="" set MODE=all
set DRV=X:

rem --- Java / Android SDK
if not "%JAVA_HOME%"=="" if exist "%JAVA_HOME%\bin\java.exe" goto java_ok
for %%D in ("%ProgramFiles%\Microsoft\jdk-21*" "%ProgramFiles%\Microsoft\jdk-17*" "%ProgramFiles%\Eclipse Adoptium\jdk-21*" "%ProgramFiles%\Eclipse Adoptium\jdk-17*" "%ProgramFiles%\Android\Android Studio\jbr") do if exist "%%~D\bin\java.exe" if "%JAVA_HOME%"=="" set JAVA_HOME=%%~D
:java_ok
if not "%JAVA_HOME%"=="" set PATH=%JAVA_HOME%\bin;%PATH%
where java >nul 2>nul || (echo *** Java bulunamadi. & goto hata)
if "%ANDROID_HOME%"=="" if exist "%LOCALAPPDATA%\Android\Sdk" set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk
if "%ANDROID_HOME%"=="" (echo *** Android SDK bulunamadi. & goto hata)
set ANDROID_SDK_ROOT=%ANDROID_HOME%

rem --- Imza bilgileri (CIKTI\KEYSTORE-BILGI.txt ve .keystore - YEDEKLEYIN, gizli tutun)
if not exist "CIKTI\fastbird-upload.keystore" (echo *** CIKTI\fastbird-upload.keystore yok. & goto hata)
for /f "usebackq tokens=1,* delims==" %%A in ("CIKTI\KEYSTORE-BILGI.txt") do set %%A=%%B
if not exist node_modules (echo *** node_modules yok, once npm install calistirin. & goto hata)

echo sdk.dir=%ANDROID_HOME:\=/%> android\local.properties

echo 1/3  Kisa surucu takiliyor (%DRV%)...
subst %DRV% /d >nul 2>nul
subst %DRV% "%~dp0."
if errorlevel 1 (echo *** %DRV% surucusu takilamadi. & goto hata)

set TASKS=assembleRelease bundleRelease
if /i "%MODE%"=="apk" set TASKS=assembleRelease
if /i "%MODE%"=="aab" set TASKS=bundleRelease

echo 2/3  Derleniyor (%TASKS%) - ilk seferde uzun surebilir...
rem Windows'ta antivirus/CMake dosya kilitleri bazen gecici hata verir; derleme artimli oldugu icin yeniden denenir.
set TRY=0
:deneme
set /a TRY+=1
pushd %DRV%\android
call .\gradlew.bat %TASKS% --no-daemon --max-workers=2 "-PFASTBIRD_STORE_FILE=%DRV%/CIKTI/fastbird-upload.keystore" "-PFASTBIRD_STORE_PASSWORD=%FASTBIRD_STORE_PASSWORD%" "-PFASTBIRD_KEY_ALIAS=%FASTBIRD_KEY_ALIAS%" "-PFASTBIRD_KEY_PASSWORD=%FASTBIRD_KEY_PASSWORD%"
set ERR=%errorlevel%
popd
if not "%ERR%"=="0" if %TRY% LSS 60 (echo --- Deneme %TRY% basarisiz, yeniden deneniyor... & timeout /t 5 >nul & goto deneme)

subst %DRV% /d >nul 2>nul
if not "%ERR%"=="0" goto hata

echo 3/3  Ciktilar kopyalaniyor...
set APK=android\app\build\outputs\apk\release\app-release.apk
set AAB=android\app\build\outputs\bundle\release\app-release.aab
if exist "%APK%" copy /y "%APK%" "CIKTI\FastBird-release.apk" >nul
if exist "%AAB%" copy /y "%AAB%" "CIKTI\FastBird-release.aab" >nul
echo.
echo TAMAM! Cikti klasoru: %~dp0CIKTI
dir /b "CIKTI\*.apk" "CIKTI\*.aab" 2>nul
if not defined NOPAUSE pause
exit /b 0

:hata
subst %DRV% /d >nul 2>nul
echo.
echo *** Derleme basarisiz. Yukaridaki hata mesajini iletin. ***
if not defined NOPAUSE pause
exit /b 1
