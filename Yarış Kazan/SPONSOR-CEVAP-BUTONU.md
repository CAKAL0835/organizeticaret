# Sponsor platformu üzerinden cevap verme

Patronun 28.11 tarihli ses kaydına göre yarışmacılar sorulara, o gün popülerleştirilecek
platformdan (Acil Destek uygulaması, bir firmanın Instagram'ı ya da web sitesi vb.) cevap verir.

## Yönetim panelinde

1. **Canlı Yarışma → Yeni Yarışma** (veya mevcut yarışmada **Düzenle**):
   - **Ödül (görünen metin):** Örneğin `1.000.000 TL` veya `Sıfır Otomobil`.
   - **Nakit tutar:** Ürün ödülde boş bırakılır. Bu durumda kazanandan IBAN istenmez.
   - **Cevap platformu:** Örneğin `Acil Destek`.
   - **Cevap linki:** Mobil uygulamadaki "Yarışmaya Katıl" butonu bu linke yönlendirir.
2. **Sosyal Görevler:** Görevin "Yarışma günü" o yarışmanın tarihi olmalıdır. Görev 3–5 gün önceden
   yayınlanabilir ve kullanıcılar ana sayfada sıradaki görevi görür.
   - Herkes yarışabilir, ama ödülü yalnızca o günün görevi onaylananlar alır.
   - Finalist listesinde "Görev tamam" / "Görev yok · ödül alamaz" etiketi görünür.
   - Görevi olmayan biri kazanan ilan edilirse ödeme kaydı açılmaz.

## Sponsor sayfasına konacak cevap butonu

Cevap ekranı, mobil uygulamanın web sürümünün `?embed=1` adresidir. Bu modda:
- Tanıtım ekranları, ana sayfa, görev ve profil ekranları yoktur.
- Kullanıcı giriş yapar (e-posta + şifre + e-posta kodu) ve yarışma başlayınca soru otomatik açılır.

Kurulum:
1. `npm run build` ile oluşan `dist/` klasörünü bir web sunucusunda yayınlayın
   (örneğin Vercel, Netlify veya şirket sunucusu, HTTPS ile).
2. Supabase → Authentication → URL Configuration bölümünde bu adresi **Redirect URLs** listesine ekleyin.
3. Yönetim paneli → **Ayarlar → Cevap butonunun web adresi** alanına bu adresi girin.
4. Canlı Yarışma ekranındaki **Kodu Kopyala** ile alınan `<iframe>` kodunu sponsorun sayfasına ekleyin.
   Sponsor bir mobil uygulamaysa (örneğin Acil Destek) aynı adresi kendi WebView'inde açabilir.

Not: Google ile giriş iframe içinde çalışmadığı için gömülü modda gizlidir.
