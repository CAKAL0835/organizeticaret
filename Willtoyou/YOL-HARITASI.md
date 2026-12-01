# Willtoyou – Yayın Yol Haritası

Tarih: 2026-10-20 · İncelenen: `project-bolt-sb1-nvobzwfk.zip` (Bolt.new çıktısı)

## 1. Projenin gerçek durumu

| Konu | Durum |
|---|---|
| Teknoloji | React 18 + Vite + TypeScript + Tailwind, Capacitor 7 ile sarılmış (WebView uygulaması) |
| Platform | Yalnızca `android/` klasörü var. **iOS projesi yok.** |
| Paket adı | `com.willtoyou.app`, versiyon 1.0 (versionCode 1) |
| Backend / veritabanı | **YOK.** Tüm veri `localStorage` veya bellekte. Sunucu çağrısı (fetch/axios) yok. |
| Giriş sistemi | Sahte: e-posta ve şifre dolu olsa yeter (`UserLogin.tsx`). Kayıt gerçekten hesap oluşturmuyor. |
| Admin girişi | Kullanıcı adı ve şifre kodun içine gömülü (`AdminLogin.tsx`). Uygulamayı açan herkes okuyabilir. |
| Şifre sıfırlama | Doğrulama kodu sabit "123456" (`ForgotPasswordModal.tsx`). Gerçek e-posta gitmiyor. |
| Ödeme | `setTimeout` ile simüle ediliyor (`PaymentIntegration.tsx`). Gerçek ödeme yok. Kredi kartı, operatör faturası vb. ekranlar var. |
| Ölüm tespiti | Arayüz var (`DeathDetectionSystem.tsx`), ama sunucuda çalışan zamanlayıcı yok. Uygulama kapalıyken hiçbir şey tetiklenmez. |
| Mektup/video/günlük teslimi | Gönderim altyapısı yok (e-posta, SMS, push yok). Video kaydı/yükleme depolaması yok. |
| Push bildirim | Simülasyon (`Math.random`). Firebase yapılandırması (`google-services.json`) yok. |
| Admin panelinden fiyat/limit | Ayarlar `localStorage`'da. Yalnızca o cihazdaki tarayıcıyı etkiler, kullanıcılara yansımaz. |
| Android imzalama | Keystore yok, `minifyEnabled false`, ikonlar Capacitor varsayılanı olabilir. |
| `index.html` | Vite varsayılan favicon, iOS ikonları yok. `manifest.json` ikonları `/icons/…` yolunda ama `public/icons` klasörü yok. |

**Kısa sonuç:** Uygulama bir **arayüz prototipi**. Mağazaya yüklenebilir bir APK üretebilirsiniz, ama ürünün asıl vaadi (kullanıcı öldüğünde içeriklerin sevdiklerine ulaşması) şu an çalışmıyor. Gerçek kullanıcı verisi toplanırsa da güvenli değil. Mağazalar ayrıca sahte ödeme ve çalışmayan özellikler nedeniyle reddedebilir.

## 2. Yayından önce şart olanlar (engelleyiciler)

1. **Backend kurulması.** Önerim Supabase (Postgres + Auth + Storage + Edge Functions + zamanlanmış görevler). Alternatif Firebase. Gerekenler:
   - Gerçek kayıt/giriş (e-posta doğrulama, şifre sıfırlama)
   - Kullanıcı, alıcı, mektup, günlük, video, belge tabloları (satır bazlı yetki: herkes yalnızca kendi verisini görür)
   - Videolar ve belgeler için şifreli depolama
   - Paket, fiyat ve limit ayarlarının sunucuda tutulması (admin panel bunları buradan yönetir)
2. **Admin panelinin güvenliği.** Gömülü şifre kaldırılmalı. Admin ayrı bir rol olarak sunucuda doğrulanmalı. Mümkünse admin paneli mobil uygulamadan çıkarılıp ayrı bir web sitesine alınmalı. Kodda `Hakan / 12345` şu an açık, bu zip'i paylaştıysanız o şifre geçersiz sayılmalı.
3. **Ölüm tespiti ve teslimat motoru (ürünün kalbi).** Sunucuda çalışan zamanlanmış görev:
   - Giriş yapılmadıkça uyarı (e-posta, push, SMS) gönderme, 4 uyarı sonrası "ölü kabul" durumuna geçme
   - Önerim: son adım öncesi güvenilir kişi onayı. Yanlış alarm kullanıcıya ve aileye ciddi zarar verir.
   - Planlanan tarihte alıcıya e-posta/SMS ile güvenli bağlantı gönderme
4. **Gerçek ödeme.** Dijital abonelikler iOS'ta Apple In-App Purchase, Android'de Google Play Billing ile satılmak zorunda. Kredi kartı ve operatör faturası ekranları mobil uygulamadan kaldırılmalı. Capacitor için RevenueCat önerilir (iki mağazayı tek yerde yönetir). Admin panelinden fiyat değişikliği mağaza ürün fiyatlarıyla senkron olmalı.
5. **Hukuki.** Gizlilik politikası ve kullanım şartları gerçek metinlere dönüşmeli ve yayın adresinde (URL) durmalı. Kişisel veri (KVKK/GDPR) kapsamında açık rıza, veri silme hakkı, "öldü kabul etme" şartının sözleşmede açıkça yer alması ve avukat kontrolü gerekir. Uygulama içi **hesap silme** özelliği hem Apple hem Google için zorunlu.
6. **iOS projesinin eklenmesi.** `npm i @capacitor/ios && npx cap add ios`. iOS derlemesi için **Mac ve Xcode** gerekir (ya da bulut derleme: Codemagic, Expo EAS benzeri, Ionic Appflow).

## 3. Mağaza hesapları ve maliyet

- **Google Play Console:** tek seferlik 25 USD. Kişisel hesap için 12–14 gün boyunca en az 12 test kullanıcılı kapalı test şartı olabilir. Kurum hesabı için D-U-N-S numarası gerekir.
- **Apple Developer Program:** yıllık 99 USD. Kurum olarak açılırsa D-U-N-S gerekir.
- Hesap sahibi şirket/kişi, mağazadaki geliştirici adı olur. Bunu önceden karar verin.

## 4. Yol haritası

### Aşama 0: Karar ve hazırlık (1–3 gün)
- Geliştirici hesaplarını (Apple, Google) başlatın. Onay günler sürebilir.
- Uygulama adı, `com.willtoyou.app` paket kimliği, alan adı (willtoyou.com) ve destek e-postası netleştirilsin.
- README'deki kişisel e-posta adresi, kodda kalmasın.
- Backend seçimi (öneri: Supabase).

### Aşama 1: Backend ve gerçek özellikler (3–6 hafta, ekip büyüklüğüne bağlı)
1. Auth, veritabanı şeması, güvenlik kuralları
2. Mektup, günlük, video yükleme (şifreli depolama) ve alıcı atama
3. Zamanlanmış teslimat ve ölüm tespiti motoru
4. Bildirim altyapısı (FCM/APNs, e-posta sağlayıcı, gerekirse SMS)
5. RevenueCat + mağaza ürünleri (Silver/Gold/Platinum benzeri paketler)
6. Admin paneli: sunucu tabanlı rol, fiyat/limit yönetimi
7. Mevcut ekranlardaki simülasyon kodlarının (`setTimeout`, sabit kodlar) temizlenmesi

### Aşama 2: Mobil paketleme (1 hafta)
- Capacitor eklentileri: push, kamera/mikrofon, dosya seçici, güvenli depolama, biyometrik kilit (opsiyonel)
- Gerçek ikon, splash, iOS ve Android store görselleri
- İzin metinleri (kamera, mikrofon, bildirim) iki dilde
- Android: release keystore (güvenle yedekleyin, kaybolursa uygulama güncellenemez), `minifyEnabled true`, AAB üretimi, `versionCode` artırma
- iOS: bundle ID, signing, capabilities (Push, In-App Purchase)

### Aşama 3: Test (1–2 hafta)
- Kendi cihazlarınızda uçtan uca test: kayıt, içerik oluşturma, ölüm simülasyonu (test modunda), teslimat
- Google Play kapalı test, Apple TestFlight
- Güvenlik gözden geçirmesi (yetki kontrolü, veri sızıntısı, yedekleme: `android:allowBackup` kapatılmalı)

### Aşama 4: Mağaza gönderimi (1–2 hafta, incelemeler dahil)
- **Google Play:** Veri güvenliği formu, içerik derecelendirme, hedef kitle, gizlilik politikası URL'si, hesap silme URL'si, store sayfası metinleri, ekran görüntüleri. İlk inceleme genelde 1–7 gün.
- **App Store:** Gizlilik "besin etiketleri", App Review notları (test hesabı verin), ekran görüntüleri (6.7" ve iPad gerekiyorsa), IAP ürün incelemesi. Genelde 1–3 gün, ret olursa tekrar.
- Kritik ret nedenleri: sahte/çalışmayan özellik, IAP dışı ödeme, hesap silme eksikliği, gizlilik politikası eksikliği.

### Aşama 5: Yayın sonrası
- Çökme ve hata izleme (Sentry/Crashlytics), analitik
- Veri yedekleme ve olay müdahale planı. Bu kadar hassas veride güven en büyük değerinizdir.
- Müşteri desteği ve yanlış "öldü" tespiti için itiraz/iptal süreci

## 5. Gerçekçi takvim

| Senaryo | Süre |
|---|---|
| Deneyimli 1–2 geliştirici, tam özellik | yaklaşık 6–10 hafta |
| Önce yalnızca "çalışan çekirdek" (kayıt, mektup/video, teslimat, tek paket) | yaklaşık 4–6 hafta |
| Mevcut haliyle yükleme | Teknik olarak mümkün, ama önermem: ret riski yüksek, güvenlik riski var |

## 6. Hemen yapılabilecek ucuz adımlar

1. Geliştirici hesaplarını açın.
2. Admin kullanıcı/şifresini (`Hakan/12345`) başka bir yerde kullanıyorsanız değiştirin.
3. Gizlilik politikası ve şartları için hukuki destek alın.
4. Backend kararını verin; ben şemayı ve ilk entegrasyonu hazırlayabilirim.
