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

echo.
echo ==============================================
echo   Cekilisle Sat YONETIM - yayin imza anahtari olusturma
echo ==============================================
echo.
echo UYARI: Bu anahtar ve sifresi Google Play guncellemeleri icin SONSUZA DEK gereklidir.
echo Kaybederseniz uygulamayi guncelleyemezsiniz. Olusan dosyayi ve sifreyi yedekleyin
echo ^(ornegin sifre yoneticisi + ikinci bir guvenli konum^). Baskasiyla paylasmayin.
echo.

where keytool >nul 2>nul
if errorlevel 1 (
  echo *** keytool bulunamadi. Android Studio'yu kurun ^(JDK ile gelir^) ve tekrar deneyin.
  pause
  exit /b 1
)
if exist keystore.properties (
  echo *** keystore.properties zaten var. Mevcut anahtari ezmemek icin durdum.
  pause
  exit /b 1
)

set /p PASS=Anahtar sifresi (en az 8 karakter, guclu bir sifre secin):
if "%PASS%"=="" goto hata
set /p NAME=Ad Soyad (sertifikada gorunur):
set /p ORG=Kurum/Sirket adi:

keytool -genkeypair -v -storetype PKCS12 -keystore cekilislesat-admin-release.jks -alias cekilislesat-admin -keyalg RSA -keysize 2048 -validity 10000 -storepass "%PASS%" -keypass "%PASS%" -dname "CN=%NAME%, O=%ORG%, C=TR"
if errorlevel 1 goto hata

> keystore.properties echo storeFile=cekilislesat-admin-release.jks
>> keystore.properties echo storePassword=%PASS%
>> keystore.properties echo keyAlias=cekilislesat-admin
>> keystore.properties echo keyPassword=%PASS%

echo.
echo ==============================================
echo   TAMAM!  android\cekilislesat-admin-release.jks olustu.
echo   Bu dosyayi ve sifreyi simdi yedekleyin.
echo ==============================================
pause
exit /b 0

:hata
echo.
echo *** Bir adim basarisiz oldu.
pause
exit /b 1
