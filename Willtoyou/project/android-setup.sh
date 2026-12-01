#!/bin/bash

# WillToYou Android APK Oluşturma Betiği
echo "WillToYou Android APK Oluşturma İşlemi Başlatılıyor..."

# 1. Gerekli paketleri yükle
echo "Capacitor paketleri yükleniyor..."
npm add @capacitor/core @capacitor/cli @capacitor/android

# 2. Uygulamayı derle
echo "Uygulama derleniyor..."
npm run build

# 3. Capacitor'ı başlat (eğer capacitor.config.ts yoksa)
if [ ! -f "capacitor.config.ts" ]; then
  echo "Capacitor yapılandırması oluşturuluyor..."
  npx cap init WillToYou com.willtoyou.app --web-dir=dist
fi

# 4. Android platformunu ekle
echo "Android platformu ekleniyor..."
npx cap add android

# 5. Web kodunu Android projesine kopyala
echo "Web kodu Android projesine senkronize ediliyor..."
npx cap sync android

echo "İşlem tamamlandı!"
echo "Android Studio'da projeyi açmak için: npx cap open android"
echo "Android Studio'da APK oluşturmak için:"
echo "1. Build > Build Bundle(s) / APK(s) > Build APK(s)"
echo "2. İmzalı APK için: Build > Generate Signed Bundle / APK"