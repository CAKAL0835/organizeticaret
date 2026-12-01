# Yarış Kazan — Yönetim Uygulaması

Mobil uygulamadan bağımsız, aynı Supabase projesine bağlı yönetim paneli.
Yönetici yetkisi veritabanındaki RLS kurallarıyla denetlenir; bu uygulamada **service role anahtarı kullanılmaz**.

## Kurulum

1. **Veritabanı şeması (bir kez):** Supabase Dashboard → SQL Editor → `../supabase/migrations/20261127000000_init.sql` dosyasının içeriğini yapıştırıp çalıştırın.
2. **İlk yönetici hesabı:** Supabase Dashboard → Authentication → Users → *Add user* ile e-posta/şifre oluşturun, sonra SQL Editor'de:
   ```sql
   update public.profiles set is_admin = true where email = 'yonetici@ornek.com';
   ```
   Sonraki yöneticileri panelin **Kullanıcılar** sayfasından atayabilirsiniz.
3. **Ortam değişkenleri:** `.env` dosyasında `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` olmalı (mobil uygulamayla aynı değerler).
4. **Çalıştırma:**
   ```bash
   npm install
   npm run dev      # http://localhost:5174
   npm run build    # dist/ klasörüne üretim derlemesi
   ```

## Sayfalar

| Sayfa | Ne yapar |
|---|---|
| Genel Bakış | Yayın durumu, bugünün görevi, bekleyen onay/ödeme sayıları, son yarışmalar |
| Canlı Yarışma | Yarışma oluşturma, yayını başlatma, soruları sırayla yayınlama (süre dolunca otomatik kapanır), şık dağılımı, "hepsi doğru" sayısı, finalist belirleme, finalist eleme, kazanan ilan etme |
| Soru Havuzu | Soru ekleme/düzenleme/silme, 4 şık, doğru cevap, süre, sıra, yarışmaya atama |
| Görevler & Onaylar | Günlük sosyal görev tanımlama (kurum, tutar, gün) ve kullanıcı teslimlerini dekontla birlikte onaylama/reddetme |
| Kullanıcılar | Arama, şehir filtresi, düzenleme, telefon onayı, hesap engelleme, yönetici yetkisi |
| Sunucular | Sunucu ekleme, bugünkü yayında / yarının sunucusu olarak işaretleme |
| Ödül Ödemeleri | Kazananın IBAN'ı, planlanan ödeme zamanı, "ödendi" işaretleme |
| Bildirimler | Herkese veya şehre göre uygulama içi duyuru |
| Ayarlar | Yayın saati, ödül tutarı, ödeme saati, yarının ödülü, davet mesajı, yayın açık/kapalı |

## Güvenlik notları

- Doğru cevaplar `question_keys` tablosunda durur ve yalnızca yöneticiler okuyabilir; yarışmacılar uygulamayı kurcalasa bile göremez.
- Yarışmacılar yalnızca yayındaki soruya, bir kez cevap verebilir; cevabını değiştiremez.
- Görev onayı, finalist/kazanan belirleme ve ödeme durumu yalnızca yöneticiler tarafından değiştirilebilir.
- Engellenen hesaplar yarışmaya katılamaz ve cevap gönderemez.
