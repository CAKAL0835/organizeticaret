@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

rem Uygun bir Java (JDK 17-21) bul: once JAVA_HOME, sonra yaygin konumlar, en son Android Studio'nun Java'si
if not "%JAVA_HOME%"=="" if exist "%JAVA_HOME%\bin\java.exe" goto java_ok
for %%D in ("%ProgramFiles%\Microsoft\jdk-21*" "%ProgramFiles%\Microsoft\jdk-17*" "%ProgramFiles%\Eclipse Adoptium\jdk-21*" "%ProgramFiles%\Eclipse Adoptium\jdk-17*" "%ProgramFiles%\Java\jdk-21*" "%ProgramFiles%\Java\jdk-17*") do if exist "%%~D\bin\java.exe" if "%JAVA_HOME%"=="" set JAVA_HOME=%%~D
if "%JAVA_HOME%"=="" if exist "%ProgramFiles%\Android\Android Studio\jbr\bin\java.exe" set JAVA_HOME=%ProgramFiles%\Android\Android Studio\jbr
:java_ok
if not "%JAVA_HOME%"=="" set PATH=%JAVA_HOME%\bin;%PATH%

rem Kullanim:  build-android.cmd          -> yayin paketi (AAB, Google Play icin)
rem            build-android.cmd debug    -> deneme APK'si (telefona kurup denemek icin)

echo.
echo ==============================================
echo   WillToYou - Android derleme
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
if not exist android\local.properties (
  set SDKPATH=%ANDROID_HOME%
  if "%SDKPATH%"=="" set SDKPATH=%ANDROID_SDK_ROOT%
  powershell -NoProfile -Command "$p=$env:SDKPATH -replace '\\','/'; Set-Content -Encoding ASCII android\local.properties ('sdk.dir=' + $p)"
)

echo 1/3  Web uygulamasi derleniyor...
call npm run build
if errorlevel 1 goto hata

echo.
echo 2/3  Android projesine aktariliyor...
call npx.cmd cap sync android
if errorlevel 1 goto hata

echo.
echo 3/3  Android paketi derleniyor ^(ilk seferde indirmeler nedeniyle uzun surebilir^)...
pushd android
if /i "%1"=="debug" (
  call .\gradlew.bat assembleDebug --no-daemon
  set ERR=%errorlevel%
  set OUT=android\app\build\outputs\apk\debug\app-debug.apk
) else (
  if not exist keystore.properties (
    echo.
    echo *** android\keystore.properties yok. Once android\make-keystore.cmd calistirin.
    popd
    goto hata
  )
  call .\gradlew.bat bundleRelease --no-daemon
  set ERR=%errorlevel%
  set OUT=android\app\build\outputs\bundle\release\app-release.aab
)
popd
if not "%ERR%"=="0" goto hata

echo.
echo ==============================================
echo   TAMAM!  Cikti: %OUT%
echo ==============================================
pause
exit /b 0

:hata
echo.
echo *** Bir adim basarisiz oldu. Yukaridaki hata mesajini gelistiriciye iletin. ***
pause
exit /b 1
