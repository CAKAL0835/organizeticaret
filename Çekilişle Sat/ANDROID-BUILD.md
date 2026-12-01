# Android derleme ve yayın rehberi

İki **ayrı uygulama** vardır; ikisi de **aynı Supabase**'e (`.env`) bağlanır ve tek kod tabanından çıkar:

| | Kullanıcı uygulaması | Yönetim uygulaması |
|---|---|---|
| Ad | Çekilişle Sat | Çekilişle Sat Yönetim |
| Paket adı | `com.cekilislesat.app` | `com.cekilislesat.admin` |
| Ekranlar | `app/` | `app-admin/` |
| Android projesi | `android/` | `android-admin/` |
| Çıktı adı | `CIKTI\user-release.aab` / `.apk` | `CIKTI\admin-release.aab` / `.apk` |

Hangi uygulamanın paketleneceğini `APP_VARIANT` ortam değişkeni belirler (`user` veya `admin`, bkz. `app.config.js`). Derleme betikleri bunu kendileri ayarlar. Yönetim uygulamasına yalnızca `profiles.role = 'admin'` olan hesaplar girebilir; yönetici olmayan hesap girişte çıkış yaptırılır.

Ortak kod (`lib/`, `components/`, `contexts/`, `constants/`) iki uygulamada da kullanılır. Bir uygulamaya özel ekran `app/` veya `app-admin/` içindedir.

> `android/` ve `android-admin/` klasörleri `npx expo prebuild` ile üretilmiş yerel projelerdir ve depoda tutulur. İmza ve sürüm kodu için her birinin `app/build.gradle` dosyası elle düzenlenmiştir; **`prebuild --clean` çalıştırmayın**, çalıştırırsanız bu düzenlemeler silinir.

## 1) Bir kereye mahsus kurulum
Java (JDK 17-21) ve Android SDK bu bilgisayarda kurulu. Betikler bunları kendisi bulur.

## 2) Yayın imzası (her uygulama için bir kez)
```
android\make-keystore.cmd          (kullanıcı uygulaması)
android-admin\make-keystore.cmd    (yönetim uygulaması)
```
Her biri kendi `*.jks` ve `keystore.properties` dosyasını oluşturur. **Dosyaları ve şifreleri yedekleyin**: güncellemeler hep bu anahtarla imzalanır, kaybolursa uygulama güncellenemez. İki uygulama için **farklı** anahtar kullanılır. Dosyalar `.gitignore` içindedir.

## 3) Derleme
```
build-android.cmd user              -> CIKTI\user-release.aab   (Google Play)
build-android.cmd user apk          -> CIKTI\user-release.apk   (telefona kurulum)
build-android.cmd user debug        -> CIKTI\user-debug.apk     (deneme)

build-android.cmd admin             -> CIKTI\admin-release.aab
build-android.cmd admin apk         -> CIKTI\admin-release.apk
build-android.cmd admin debug       -> CIKTI\admin-debug.apk

build-all.cmd [aab|apk|debug]       -> ikisini art arda derler
```
`.env` içindeki `EXPO_PUBLIC_*` değerleri her iki uygulamanın JS paketine de gömülür; servis anahtarı (`.env.server.local`) hiçbirine girmez.

Yeni sürümde `app.json` içindeki `version` değerini güncelleyin; `versionCode` el ile verilecekse `gradlew ... -PversionCode=N` kullanılır.

## 4) Geliştirme sırasında çalıştırma
```
npm run web:user      -> kullanıcı uygulaması, http://localhost:8081
npm run web:admin     -> yönetim uygulaması,   http://localhost:8082
npm run start:user    /  npm run start:admin   (Expo Go / geliştirme istemcisi)
```

## 5) Otomatik hat (GitHub Actions)
`git tag v1.0.1` ve `git push origin v1.0.1` ile iki uygulamanın da imzalı AAB/APK'sı üretilir (artefakt olarak indirilir). Kullanıcı uygulaması ayrıca Play iç test kanalına yüklenir. Gizli değerler (Settings > Secrets > Actions):

| Ad | Değer |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | `.env` içindeki adres |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `.env` içindeki anon anahtar |
| `ANDROID_KEYSTORE_BASE64` | PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("android\cekilislesat-release.jks"))` |
| `ANDROID_KEYSTORE_PASSWORD` | kullanıcı uygulaması anahtar şifresi |
| `ANDROID_KEY_ALIAS` | `cekilislesat` |
| `ANDROID_ADMIN_KEYSTORE_BASE64` | aynı komut, `android-admin\cekilislesat-admin-release.jks` için |
| `ANDROID_ADMIN_KEYSTORE_PASSWORD` | yönetim uygulaması anahtar şifresi |
| `ANDROID_ADMIN_KEY_ALIAS` | `cekilislesat-admin` |
| `PLAY_SERVICE_ACCOUNT_JSON` | Play Console servis hesabı JSON içeriği |

## 6) Uygulama kimliği ve simgeler
- Paket adları `app.config.js` içindedir. Play'e yüklemeden önce değiştirmek isterseniz hem orası hem ilgili `build.gradle` hem `src/main/java/...` yolu değişir; karar verip bana söyleyin, ben değiştireyim.
- İki uygulama şu an aynı logoyu kullanır; yönetim uygulaması için ayrı simge istenirse `app.config.js` içinde `icon` / `adaptiveIcon` değişkene bağlanabilir.

## 7) iOS
Mac gerektirir. Mac olmadan bulutta derlemek için EAS Build veya Codemagic kullanılabilir (Apple Developer hesabı gerekir). Her iki uygulamanın `bundleIdentifier` değeri `app.config.js` içinde ayrıdır. Henüz kurulmadı.


## Derleme klasörü uyarısı ("Ç" harfi)

Proje klasörünün adında Türkçe karakter (Ç, ş, ğ...) varsa Gradle, native kütüphaneleri tanımaz ve derleme
"No variants exist" hatasıyla başarısız olur. Çözüm: projeyi yalnızca ASCII karakterli bir klasöre kopyalayıp orada derleyin:

    robocopy "<proje klasoru>" C:\cs-build /MIR /XD CIKTI .git android\app\build android-admin\app\build
    cd C:\cs-build
    build-all.cmd

Çıktılar `C:\cs-build\CIKTI\` altında oluşur; `CIKTI\` klasörüne geri kopyalayın.
Not: `keystore.properties` ve `.jks` dosyaları kopyayla birlikte gelir; yedeğini mutlaka ayrıca saklayın.

## Yönetim panelinden kontrol edilenler

Yönetim uygulaması > "Uygulama Ayarları": kur güvenlik payı, tek siparişte bilet sınırı, bakım modu, iletişim e-postası,
ana sayfa banner'ı, açılış uyarısı ve sayfa metinleri (Nasıl çalışır, Gizlilik, Koşullar, Hakkımızda).
Değişiklik uygulama yeniden açılınca ya da ana sayfa yenilenince geçerli olur. "Kur ve Ödemeler": canlı kur, siparişler, iade gereken ödemeler.