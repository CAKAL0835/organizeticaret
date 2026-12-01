@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

rem Kullanim:  build-android.cmd <user|admin> [aab|apk|debug]
rem   user  = "Cekilisle Sat" (kullanici uygulamasi)      -> android\
rem   admin = "Cekilisle Sat Yonetim" (yonetim uygulamasi) -> android-admin\
rem   aab   -> yayin paketi (Google Play icin)   [varsayilan]
rem   apk   -> imzali yayin APK'si (telefona kurmak icin)
rem   debug -> deneme APK'si
rem   Ornek: build-android.cmd admin apk
rem   Ikisini birden:  build-all.cmd

set APP=%1
set MODE=%2
if /i "%APP%"=="apk" (set MODE=apk& set APP=user)
if /i "%APP%"=="debug" (set MODE=debug& set APP=user)
if /i "%APP%"=="aab" (set MODE=aab& set APP=user)
if "%APP%"=="" set APP=user
if "%MODE%"=="" set MODE=aab

if /i "%APP%"=="user" (
  set ANDROID_DIR=android
  set APP_VARIANT=user
  set APP_TITLE=Cekilisle Sat
) else if /i "%APP%"=="admin" (
  set ANDROID_DIR=android-admin
  set APP_VARIANT=admin
  set APP_TITLE=Cekilisle Sat Yonetim
) else (
  echo Kullanim: build-android.cmd ^<user^|admin^> [aab^|apk^|debug]
  goto hata
)

rem Uygun bir Java (JDK 17-21) bul: once JAVA_HOME, sonra yaygin konumlar, en son Android Studio'nun Java'si
if not "%JAVA_HOME%"=="" if exist "%JAVA_HOME%\bin\java.exe" goto java_ok
for %%D in ("%ProgramFiles%\Microsoft\jdk-21*" "%ProgramFiles%\Microsoft\jdk-17*" "%ProgramFiles%\Eclipse Adoptium\jdk-21*" "%ProgramFiles%\Eclipse Adoptium\jdk-17*" "%ProgramFiles%\Java\jdk-21*" "%ProgramFiles%\Java\jdk-17*") do if exist "%%~D\bin\java.exe" if "%JAVA_HOME%"=="" set JAVA_HOME=%%~D
if "%JAVA_HOME%"=="" if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\java.exe" set JAVA_HOME=%ProgramFiles%\Android\Android Studio\jbr
:java_ok
if not "%JAVA_HOME%"=="" set PATH=%JAVA_HOME%\bin;%PATH%

echo.
echo ==============================================
echo   %APP_TITLE% - Android derleme ^(%MODE%^)
echo ==============================================
echo.

where java >nul 2>nul
if errorlevel 1 (
  echo *** Java ^(JDK 17+^) bulunamadi. Android Studio'yu kurun; JDK'yi birlikte getirir.
  echo     Ayrintilar: ANDROID-BUILD.md
  goto hata
)
if "%ANDROID_HOME%%ANDROID_SDK_ROOT%"=="" (
  if exist "%LOCALAPPDATA%\Android\Sdk" (
    set ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk
  ) else (
    echo *** Android SDK bulunamadi. Android Studio'yu kurup bir kez acin ^(SDK'yi indirir^).
    goto hata
  )
)

rem Gradle'in Android SDK'yi bulmasi icin (ters egik cizgi yerine / kullanilir)
if not exist %ANDROID_DIR%\local.properties (
  set SDKPATH=%ANDROID_HOME%
  if "%SDKPATH%"=="" set SDKPATH=%ANDROID_SDK_ROOT%
  powershell -NoProfile -Command "$p=$env:SDKPATH -replace '\\','/'; Set-Content -Encoding ASCII $env:ANDROID_DIR\local.properties ('sdk.dir=' + $p)"
)

echo 1/2  Bagimliliklar kontrol ediliyor...
if not exist node_modules (
  call npm ci
  if errorlevel 1 goto hata
)

echo.
echo 2/2  Paket derleniyor ^(JS paketi Gradle icinde olusur; ilk seferde uzun surebilir^)...
rem .env icindeki EXPO_PUBLIC_* degerleri JS paketine gomulur; APP_VARIANT hangi uygulamanin paketlenecegini belirler
pushd %ANDROID_DIR%
if /i "%MODE%"=="debug" (
  call .\gradlew.bat assembleDebug --no-daemon
  set ERR=0
  if errorlevel 1 set ERR=1
  set OUT=%ANDROID_DIR%\app\build\outputs\apk\debug\app-debug.apk
  set SAVE=%APP%-debug.apk
) else if /i "%MODE%"=="apk" (
  if not exist keystore.properties (
    echo.
    echo *** %ANDROID_DIR%\keystore.properties yok. Once %ANDROID_DIR%\make-keystore.cmd calistirin.
    popd
    goto hata
  )
  call .\gradlew.bat assembleRelease --no-daemon
  set ERR=0
  if errorlevel 1 set ERR=1
  set OUT=%ANDROID_DIR%\app\build\outputs\apk\release\app-release.apk
  set SAVE=%APP%-release.apk
) else (
  if not exist keystore.properties (
    echo.
    echo *** %ANDROID_DIR%\keystore.properties yok. Once %ANDROID_DIR%\make-keystore.cmd calistirin.
    popd
    goto hata
  )
  call .\gradlew.bat bundleRelease --no-daemon
  set ERR=0
  if errorlevel 1 set ERR=1
  set OUT=%ANDROID_DIR%\app\build\outputs\bundle\release\app-release.aab
  set SAVE=%APP%-release.aab
)
popd
if not "%ERR%"=="0" goto hata

rem Ciktiyi CIKTI\ klasorune kopyala (kullanici ve yonetim dosyalari karismasin diye adlarinda uygulama adi var)
if not exist CIKTI mkdir CIKTI
copy /y "%OUT%" "CIKTI\%SAVE%" >nul

echo.
echo ==============================================
echo   TAMAM!  Cikti: CIKTI\%SAVE%
echo ==============================================
if not defined NOPAUSE pause
exit /b 0

:hata
echo.
echo *** Bir adim basarisiz oldu. Yukaridaki hata mesajini gelistiriciye iletin. ***
if not defined NOPAUSE pause
exit /b 1
