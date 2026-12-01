# WillToYou PWA Kurulum Rehberi

Bu rehber, WillToYou web uygulamasını Progressive Web App (PWA) olarak yapılandırma sürecini anlatmaktadır.

## 1. Gerekli Dosyaları Oluşturma

### manifest.json

`public` klasörüne `manifest.json` dosyasını ekleyin. Bu dosya zaten oluşturuldu.

### Service Worker

`public` klasöründe zaten bir `sw.js` dosyanız var. Bu dosya push bildirimleri için yapılandırılmış. PWA desteği için aşağıdaki özellikleri ekleyebilirsiniz:

```javascript
// sw.js dosyasına eklenecek kodlar

// Cache ismi ve sürümü
const CACHE_NAME = 'willtoyou-cache-v1';

// Önbelleğe alınacak dosyalar
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/index.js',
  '/assets/index.css',
  // Diğer statik dosyalar
];

// Service Worker kurulumu
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Ağ isteklerini yakalama
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache'de varsa cache'den döndür
        if (response) {
          return response;
        }
        
        // Cache'de yoksa ağdan getir ve cache'e ekle
        return fetch(event.request).then(
          (response) => {
            // Geçersiz yanıt veya opaque yanıt ise cache'leme
            if (!response || response.status !== 200 || response.type === 'opaque') {
              return response;
            }

            // Cache için yanıtın bir kopyasını oluştur
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        );
      })
  );
});

// Service Worker aktivasyonu ve eski cache'leri temizleme
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...');
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  event.waitUntil(self.clients.claim());
});
```

## 2. Service Worker'ı Kaydetme

`src/main.tsx` dosyasına service worker kaydını ekleyin:

```typescript
// Service Worker kaydı
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('Service Worker registered: ', registration);
      })
      .catch(error => {
        console.log('Service Worker registration failed: ', error);
      });
  });
}
```

## 3. İkonlar Oluşturma

PWA için gerekli ikonları oluşturun ve `public/icons` klasörüne ekleyin:

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png

İkonları oluşturmak için [PWA Asset Generator](https://github.com/onderceylan/pwa-asset-generator) gibi araçları kullanabilirsiniz.

## 4. index.html Dosyasını Güncelleme

`index.html` dosyasına aşağıdaki meta etiketlerini ekleyin:

```html
<link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#f97316" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="WillToYou" />
<link rel="apple-touch-icon" href="/icons/icon-152x152.png" />
```

## 5. Offline Deneyimi İyileştirme

Kullanıcılar çevrimdışı olduğunda gösterilecek bir sayfa oluşturun:

```html
<!-- public/offline.html -->
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Çevrimdışı - WillToYou</title>
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #f9fafb;
      color: #1f2937;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
      text-align: center;
    }
    .logo {
      width: 80px;
      height: 80px;
      background-color: #f97316;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 24px;
    }
    h1 {
      font-size: 24px;
      margin-bottom: 16px;
    }
    p {
      margin-bottom: 24px;
      color: #4b5563;
    }
    button {
      background-color: #1e3a8a;
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
    }
    button:hover {
      background-color: #1e40af;
    }
  </style>
</head>
<body>
  <div class="logo">
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 18.12a6.18 6.18 0 0 0 2.32-2.39"></path>
      <path d="M18.3 13.9a6.19 6.19 0 0 0 .25-5.97"></path>
      <path d="M13.94 5.67a6.2 6.2 0 0 0-5.94.25"></path>
      <path d="M5.67 10.06a6.2 6.2 0 0 0 .25 5.94"></path>
      <path d="M10.06 18.33a6.18 6.18 0 0 0 3.94 0"></path>
      <path d="M16 12a4 4 0 0 1-4 4"></path>
      <path d="M12 8a4 4 0 0 1 4 4"></path>
      <path d="M12 16a4 4 0 0 1-4-4"></path>
      <path d="M8 12a4 4 0 0 1 4-4"></path>
      <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"></path>
    </svg>
  </div>
  <h1>Çevrimdışısınız</h1>
  <p>İnternet bağlantınız olmadığı için WillToYou uygulamasına erişilemiyor. Lütfen bağlantınızı kontrol edin ve tekrar deneyin.</p>
  <button onclick="window.location.reload()">Yenile</button>
</body>
</html>
```

Service worker'ı güncelleyerek çevrimdışı sayfayı gösterin:

```javascript
// Çevrimdışı sayfa
const OFFLINE_URL = '/offline.html';

// Kurulum sırasında offline sayfasını cache'e ekle
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll([...urlsToCache, OFFLINE_URL]);
      })
  );
  self.skipWaiting();
});

// Fetch olayını güncelle
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        
        return fetch(event.request).then(
          (response) => {
            if (!response || response.status !== 200 || response.type === 'opaque') {
              // Ağ hatası durumunda ve HTML isteği ise offline sayfasını göster
              if (event.request.destination === 'document') {
                return caches.match(OFFLINE_URL);
              }
              return response;
            }

            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          }
        ).catch(() => {
          // Ağ hatası durumunda ve HTML isteği ise offline sayfasını göster
          if (event.request.destination === 'document') {
            return caches.match(OFFLINE_URL);
          }
          // Diğer kaynaklar için hata döndür
          throw new Error('Network error');
        });
      })
  );
});
```

## 6. PWA'yı Test Etme

1. Uygulamayı production modunda derleyin: `npm run build`
2. Bir statik sunucu kullanarak test edin: `npx serve -s dist`
3. Chrome DevTools'un Application sekmesini kullanarak PWA özelliklerini kontrol edin
4. Lighthouse aracını kullanarak PWA puanınızı kontrol edin

## 7. PWA'yı APK'ya Dönüştürme

PWA'nızı APK'ya dönüştürmek için şu araçları kullanabilirsiniz:

1. [PWA2APK](https://pwa2apk.com/) - Online bir araç
2. [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) - Google'ın resmi aracı
3. [PWA Builder](https://www.pwabuilder.com/) - Microsoft'un aracı

### Bubblewrap ile APK Oluşturma

```bash
# Bubblewrap CLI'yi yükle
npm install -g @bubblewrap/cli

# Yeni bir proje başlat
bubblewrap init --manifest=https://your-pwa-url.com/manifest.json

# APK oluştur
bubblewrap build
```

## 8. Sonuç

Bu adımları tamamladıktan sonra, WillToYou uygulamanız:

1. PWA olarak çalışacak
2. Kullanıcılar tarafından ana ekrana eklenebilecek
3. Çevrimdışı çalışabilecek
4. APK olarak dağıtılabilecek

PWA yaklaşımı, tam native bir uygulama kadar güçlü olmasa da, hızlı bir şekilde mobil platformlara ulaşmanızı sağlar ve kullanıcı deneyimini iyileştirir.