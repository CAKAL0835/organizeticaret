# Android derleme (APK / AAB)

İki uygulama Capacitor ile paketlenir:

| Uygulama | Klasör | Paket adı |
|---|---|---|
| Yarış Kazan (kullanıcı) | `android/` | `com.organizeticaret.yariskazan` |
| Yarış Kazan Yönetim (admin) | `admin-panel/android/` | `com.organizeticaret.yariskazan.yonetim` |

## İmza

- Anahtar: `android-signing/yariskazan-upload.jks`, şifreler: `android-signing/keystore.properties`.
- Bu klasör git'e eklenmez. **İkisini de güvenli bir yerde yedekleyin**; kaybolursa uygulama Play Store'da güncellenemez.

## Yeniden derleme

Gradle, Türkçe karakter içeren yollarda ("Yarış") Windows'ta derlemeyi reddeder. Proje geçici bir sürücü harfine bağlanarak derlenir:

```bash
subst Y: "C:\Users\cakal\Desktop\Organize Ticaret\Yarış Kazan"
```

Kullanıcı uygulaması:

```bash
cd /d Y:\ && npm run build && npx cap sync android && cd android && gradlew assembleRelease bundleRelease
```

Yönetim uygulaması:

```bash
cd /d Y:\admin-panel && npm run build && npx cap sync android && cd android && gradlew assembleRelease bundleRelease
```

Çıktılar: `app/build/outputs/apk/release/app-release.apk` ve `app/build/outputs/bundle/release/app-release.aab`.
Her yeni Play Store sürümünde `android/app/build.gradle` içindeki `versionCode` değerini 1 artırın.

İş bitince: `subst Y: /D`
