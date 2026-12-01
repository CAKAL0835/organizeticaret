# WillToYou - Dijital Miras Platformu

## 🎨 Renk Paleti

Uygulamamızda kullanılan ana renkler:

### Ana Renkler
- **Turuncu (Primary)**: `#f97316` - Ana marka rengi
- **Lacivert (Secondary)**: `#1e40af` - İkincil marka rengi  
- **Koyu Kırmızı (Danger)**: `#dc2626` - Uyarı ve hata durumları

### Renk Kullanım Prensipleri
- Renkler **gradient olmadan** net şekilde kullanılır
- Renkler birbirine karışmaz, keskin geçişler tercih edilir
- Her rengin 50-900 arası tonları mevcuttur
- Accessibility standartlarına uygun kontrast oranları

## 📱 AAB Dosyası Nasıl Alınır?

### Android App Bundle (AAB) Oluşturma

Bu proje şu anda **web uygulaması** olarak geliştirilmiştir. AAB dosyası almak için aşağıdaki adımları izleyin:

#### 1. React Native'e Dönüştürme
```bash
# Expo CLI kurulumu
npm install -g @expo/cli

# Yeni Expo projesi oluştur
npx create-expo-app WillToYou --template

# Mevcut kodları Expo projesine taşı
```

#### 2. Capacitor ile Hibrit Uygulama
```bash
# Capacitor kurulumu
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android

# Capacitor başlatma
npx cap init WillToYou com.willtoyou.app

# Android platformu ekleme
npx cap add android

# Build alma
npm run build
npx cap sync
npx cap open android
```

#### 3. Cordova ile Hibrit Uygulama
```bash
# Cordova kurulumu
npm install -g cordova

# Cordova projesi oluştur
cordova create WillToYou com.willtoyou.app WillToYou

# Android platformu ekle
cordova platform add android

# Build al
cordova build android --release
```

### AAB Dosyası Oluşturma (Android Studio)

1. **Android Studio'da projeyi aç**
2. **Build > Generate Signed Bundle/APK** seç
3. **Android App Bundle** seçeneğini işaretle
4. **Keystore** bilgilerini gir
5. **Release** modunu seç
6. **Build** butonuna tıkla

### Gerekli Dosyalar

AAB oluşturmak için gerekli dosyalar:
- `android/app/build.gradle`
- `android/app/src/main/AndroidManifest.xml`
- Keystore dosyası (.jks)
- İkonlar ve splash screen'ler

### Play Console'a Yükleme

1. [Google Play Console](https://play.google.com/console)'a giriş yap
2. **Yeni uygulama oluştur**
3. **Uygulama paketleri** bölümüne git
4. AAB dosyasını yükle
5. **İnceleme için gönder**

## 🚀 Özellikler

- ✅ Çok dilli destek (7 dil)
- ✅ Responsive tasarım
- ✅ Admin paneli
- ✅ Ödeme sistemi entegrasyonu
- ✅ Push notification sistemi
- ✅ Kampanya yönetimi
- ✅ Zamanlanmış mesajlar (Gold üyeler)
- ✅ Referans sistemi
- ✅ Sosyal medya entegrasyonu

## 📞 İletişim

- **E-posta**: demirdemirtas1971@gmail.com
- **Instagram**: @willtoyouapp
- **Web**: https://willtoyou.com

---

*Bu uygulama Vite + React + TypeScript + Tailwind CSS ile geliştirilmiştir.*