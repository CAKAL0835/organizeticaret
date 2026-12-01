# WillToYou – Yönetim uygulaması

Kullanıcı uygulamasından **tamamen ayrı** bir uygulamadır: ayrı klasör, ayrı yayın adresi, ayrı oturum. Kullanıcı uygulamasında yönetim kodu ya da bağlantısı yoktur.

## Güvenlik tasarımı (üst üste katmanlar)

| Katman | Nasıl |
|---|---|
| Gizlilik | Ayrı adres, arama motorlarına kapalı (`noindex`, `robots.txt`), çerçeve içine alınamaz, önbelleğe alınmaz |
| Hesap | Kayıt formu yok. Yönetici yalnızca SQL ile elle atanır |
| Kimlik | E-posta + şifre **ve e-postaya gelen 6 haneli tek kullanımlık kod** (10 dk geçerli, 5 yanlışta kilit) |
| Sunucu tarafı | Yönetim verisi yalnızca `profiles.role = 'admin'` olan hesaba verilir (`is_admin()`). E-posta kodu adımı 019 ile kaldırıldı: e-posta + şifre yeterli |
| Gizlilik taahhüdü | Yönetici mektup/video/günlük/kişi **içeriğini okuyamaz**; yalnızca sayılar ve durum |
| İzlenebilirlik | Tüm değişiklikler `admin_audit` tablosuna yazılır; silinemez ve düzenlenemez |
| Oturum | Sekme kapanınca biter; 15 dakika hareketsizlikte otomatik çıkış; hatalı denemelerde bekleme süresi uzar, 5 hatalı kodda oturum kapanır |
| Kaba kuvvet | Supabase'in hız sınırı + arayüzde artan bekleme; hata mesajı hesap var mı yok mu belli etmez |

## Kurulum

1. Supabase → SQL Editor: `project/supabase/migrations/003_admin.sql` dosyasını çalıştırın.
2. Kendinizi yönetici yapın (önce o e-postayla kullanıcı uygulamasından kayıt olmuş olmalısınız):
   ```sql
   update public.profiles set role = 'admin' where email = 'YONETICI_EPOSTASI';
   ```
   Önerilen: yönetim için ayrı, sadece bu iş için kullanılan bir e-posta adresi.
3. `012_admin_email_code.sql` uygulanmış ve `admin-code` fonksiyonu yayınlanmış olmalı (`project/supabase/_deploy-functions.cmd`). E-posta gönderimi için `EMAIL_FROM` ile SMTP ayarı gerekir (`project/supabase/use-smtp.cmd`).
4. Yerelde çalıştırma:
   ```bash
   cd admin
   npm install
   npm run dev      # http://localhost:5174
   ```
   Şifreden sonra yönetici e-postasına 6 haneli kod gelir; kodu girince panel açılır. Android uygulamasında "Bu cihazı hatırla" ile kod yerine parmak izi / ekran kilidi kullanılabilir.

## Yayınlama (kullanıcı uygulamasından ayrı)

- Ayrı bir projeyle (ör. Cloudflare Pages) **tahmin edilmesi zor bir alt alan adına** yayınlayın (ör. `yonetim-x7k2.alanadiniz.com`). Kullanıcı uygulamasından hiçbir yerde bağlantı vermeyin.
- `npm run build` çıktısı `dist/` klasörüdür; `public/_headers` dosyası güvenlik başlıklarını (CSP, X-Frame-Options vb.) Cloudflare Pages/Netlify'da otomatik uygular.
- **En güçlü dış katman:** Cloudflare Zero Trust → **Access** ile bu adresi, yalnızca sizin e-postanıza tek kullanımlık kod gönderen bir kapının arkasına alın (ücretsiz, 50 kullanıcıya kadar). Böylece giriş sayfası bile herkese görünmez.
- Yönetici hesabınızda güçlü ve benzersiz bir şifre kullanın; Yönetim e-posta kutunuzu da güçlü bir şifre ve iki adımlı doğrulamayla koruyun: kodlar oraya gelir.

## Ne yapar

- **Genel bakış:** kullanıcı, plan, motor ve teslimat sayıları; dikkat gerektirenler.
- **Kullanıcılar:** arama, abonelik (plan + bitiş) değiştirme, hesabı sıfırlama, bekleyen teslimatları iptal etme.
- **Teslimat motoru:** olaylar, teslimatlar (adres maskeli, başarısızları yeniden deneme), uyarı günleri ve bekleme süreleri.
- **Fiyat ve limitler:** kullanıcı uygulamasındaki abonelik sayfasını besler.
- **Denetim kaydı:** kim, ne zaman, neyi değiştirdi.
