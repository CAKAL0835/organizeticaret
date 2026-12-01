# Android derleme ve yayın rehberi

## 1) Bir kereye mahsus kurulum (bilgisayarda)

Bu bilgisayarda Java ve Android SDK kurulu değil. En kolay yol:

1. **Android Studio**'yu kurun (https://developer.android.com/studio). JDK'yı kendisi getirir.
2. Bir kez açın; ilk açılışta SDK'yı indirmesine izin verin (birkaç GB, 10-20 dakika).
3. Android Studio → *Settings → Languages & Frameworks → Android SDK* içinde **Android 15 (API 35)** seçili olmalı.

Komut satırı araçlarının (`java`, `keytool`) bulunması için Android Studio'nun JDK klasörünü PATH'e ekleyin (ör. `C:\Program Files\Android\Android Studio\jbr\bin`).

## 2) Yayın imzası (bir kereye mahsus)

```
android\make-keystore.cmd
```

`android\willtoyou-release.jks` ve `android\keystore.properties` oluşur. **İkisini ve şifreyi yedekleyin**: Google Play güncellemeleri hep bu anahtarla imzalanır, kaybolursa uygulama güncellenemez. Dosyalar `.gitignore` içindedir, paylaşmayın.

## 3) Derleme

```
build-android.cmd          -> yayın paketi:  android\app\build\outputs\bundle\release\app-release.aab
build-android.cmd debug    -> deneme APK'sı: android\app\build\outputs\apk\debug\app-debug.apk
```

Deneme APK'sını telefona kurarak (USB ya da dosya gönderimi) gerçek cihazda test edin.

Yeni sürüm yayınlarken `android\app\build.gradle` içinde `versionCode` değerini 1 artırın (`versionName` isteğe bağlı).

## 4) Google Play Console kontrol listesi

- [ ] Geliştirici hesabı (25 USD, tek sefer). Kişisel hesapta yayından önce **12 test kullanıcısıyla 14 gün kapalı test** istenir.
- [ ] **Gizlilik politikası adresi** (herkese açık bir web sayfası olmalı; uygulamadaki metin buraya konup yayınlanmalı).
- [ ] **Hesap silme**: uygulama içinde var (Güvenlik sayfası → Hesabı sil). Play Console'da ayrıca bir **web adresi** istenir; uygulamanın web sürümü bu amaçla kullanılabilir.
- [ ] **Veri güvenliği formu**: toplanan veriler: e-posta, ad, telefon (isteğe bağlı), kullanıcı içeriği (mektup/video/günlük), kişi bilgileri. Veriler aktarım sırasında şifrelenir, kullanıcı silme talep edebilir.
- [ ] İçerik derecelendirmesi anketi, hedef kitle (18 yaş üstü önerilir; uygulama zaten 18+ beyanı alıyor).
- [ ] Mağaza görselleri: 512×512 simge (`public/brand/icon-512.png`), 1024×500 öne çıkan görsel, en az 2 telefon ekran görüntüsü.
- [ ] Uygulama imzalama: Play App Signing'i açın, `.aab` dosyasını yükleyin.

## 5) Bilinen sınırlar (bu sürümde)

- **Google ile giriş yalnızca web'de.** Yerel uygulamada düğme gizli; yerel yönlendirme (derin bağlantı) kurulumu gerekir.
- **Ödeme yok.** Uygulama içi satın alma (Google Play Billing) henüz eklenmedi; abonelik sayfası yalnızca planı gösterir. Ücretli plan satmadan önce eklenmeli.
- **Sesli asistan / sesli yazma** Android WebView'da güvenilir çalışmaz; ilk yayında kapatılması önerilir.
- **Anlık bildirim (push)** kurulu değil; uyarılar e-postayla gider.
- E-postalardaki bağlantılar (mesajı aç, doğrulama) **web sürümüne** gider; bunun için uygulamanın herkese açık bir adreste yayınlanmış olması gerekir.

## 6) iOS

iOS paketi bir **Mac ve Xcode** gerektirir. `npx cap add ios` ile iOS projesi eklenip Mac'te açılır. Apple Developer hesabı yıllık 99 USD. Bulut derleme için (Mac olmadan) Codemagic gibi bir hizmet kullanılabilir.
