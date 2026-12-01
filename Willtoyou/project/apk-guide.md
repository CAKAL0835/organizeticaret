# WillToYou APK Oluşturma Rehberi

Bu rehber, WillToYou web uygulamasını Android APK dosyasına dönüştürme sürecini adım adım anlatmaktadır.

## 1. Capacitor ile Hibrit Uygulama Oluşturma (Önerilen Yöntem)

Capacitor, web uygulamalarını native mobil uygulamalara dönüştürmek için modern bir araçtır ve React uygulamaları için idealdir.

### Adım 1: Capacitor Kurulumu

```bash
# Capacitor paketlerini yükleme
npm add @capacitor/core @capacitor/cli @capacitor/android

# Capacitor'ı başlatma
npx cap init WillToYou com.willtoyou.app --web-dir=dist
```

### Adım 2: Uygulamayı Derleme

```bash
# Uygulamayı production için derle
npm run build
```

### Adım 3: Android Platformunu Ekleme

```bash
# Android platformunu ekle
npx cap add android
```

### Adım 4: Capacitor Konfigürasyonu

`capacitor.config.ts` dosyasını oluşturun veya düzenleyin:

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.willtoyou.app',
  appName: 'WillToYou',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https'
  }
};

export default config;
```

### Adım 5: Android Projesini Senkronize Etme

```bash
# Web kodunu Android projesine kopyala
npx cap sync android
```

### Adım 6: Android Studio'da Projeyi Açma

```bash
# Android Studio'da projeyi aç
npx cap open android
```

### Adım 7: Android Studio'da APK Oluşturma

1. Android Studio'da, üst menüden **Build > Build Bundle(s) / APK(s) > Build APK(s)** seçin
2. Derleme tamamlandığında, "locate" bağlantısına tıklayarak APK dosyasını bulabilirsiniz
3. APK genellikle `android/app/build/outputs/apk/debug/app-debug.apk` konumunda oluşturulur

### Adım 8: İmzalı APK Oluşturma (Play Store için)

1. Android Studio'da, üst menüden **Build > Generate Signed Bundle / APK** seçin
2. "APK" seçeneğini seçin ve "Next" tıklayın
3. Keystore dosyanızı oluşturun veya mevcut bir keystore seçin
4. Keystore bilgilerini doldurun ve "Next" tıklayın
5. "release" yapılandırmasını seçin ve "Finish" tıklayın
6. İmzalı APK `android/app/release` klasöründe oluşturulacaktır

## 2. Cordova ile Hibrit Uygulama Oluşturma (Alternatif Yöntem)

### Adım 1: Cordova Kurulumu

```bash
# Cordova CLI'yi global olarak yükle
npm install -g cordova

# Yeni bir Cordova projesi oluştur
cordova create WillToYouApp com.willtoyou.app WillToYou
cd WillToYouApp
```

### Adım 2: Android Platformunu Ekleme

```bash
cordova platform add android
```

### Adım 3: Web Uygulamasını Kopyalama

1. React uygulamanızı derleyin: `npm run build`
2. Derlenen dosyaları (`dist` klasöründeki) Cordova projesinin `www` klasörüne kopyalayın

### Adım 4: APK Oluşturma

```bash
cordova build android
```

APK dosyası `platforms/android/app/build/outputs/apk/debug/app-debug.apk` konumunda oluşturulacaktır.

## 3. PWA (Progressive Web App) Yaklaşımı

Web uygulamanızı PWA olarak yapılandırıp, PWA'yı APK'ya dönüştürebilirsiniz:

### Adım 1: PWA Yapılandırması

1. `manifest.json` dosyası oluşturun
2. Service Worker ekleyin
3. Gerekli ikonları ekleyin

### Adım 2: PWA'yı APK'ya Dönüştürme

PWA'nızı APK'ya dönüştürmek için [PWA2APK](https://pwa2apk.com/) veya [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) gibi araçları kullanabilirsiniz.

## 4. React Native'e Dönüştürme (Tam Native Deneyim İçin)

Eğer tam bir native deneyim istiyorsanız, uygulamanızı React Native'e dönüştürmeyi düşünebilirsiniz. Bu, daha fazla iş gerektirir ancak daha iyi performans sağlar.

### Adım 1: React Native Projesi Oluşturma

```bash
npx react-native init WillToYouApp
```

### Adım 2: Mevcut Kodu Adapte Etme

React kodunuzu React Native'e uygun şekilde adapte edin. Bu, UI bileşenlerini React Native bileşenleriyle değiştirmeyi içerir.

### Adım 3: APK Oluşturma

```bash
cd android
./gradlew assembleRelease
```

## Önemli Notlar

1. **İkonlar ve Splash Screen**: Uygulamanız için uygun ikonlar ve splash screen hazırlayın.
2. **Manifest Ayarları**: `AndroidManifest.xml` dosyasında gerekli izinleri ayarlayın.
3. **Responsive Tasarım**: Mobil ekranlarda düzgün görüntülendiğinden emin olun.
4. **Native API'lar**: Kamera, bildirimler gibi native özellikleri kullanmak için uygun eklentileri ekleyin.
5. **Test**: APK'yı farklı cihazlarda test edin.

## Tavsiye Edilen Yaklaşım

WillToYou uygulamanız için **Capacitor** yaklaşımı en uygun seçenek olacaktır. Capacitor:

- Modern ve aktif olarak geliştirilen bir araçtır
- React uygulamalarıyla iyi çalışır
- Native API'lara kolay erişim sağlar
- Vite ile uyumludur
- İyi dokümantasyona sahiptir

Capacitor ile oluşturulan APK, kullanıcılarınıza daha iyi bir deneyim sunacak ve Play Store'a yükleme için hazır olacaktır.