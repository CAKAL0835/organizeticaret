# Teslimat ve ölüm tespiti motoru – kurulum

Motor üç parçadan oluşur:

| Parça | Ne yapar |
|---|---|
| `migrations/002_engine.sql` | Tablolar, güvenlik kuralları, "giriş yapınca sıfırla" tetikleyicisi, teslimat oluşturma fonksiyonu |
| `functions/engine-tick` | Saatlik çalışır: uyarı e-postaları, karar, güvenilir kişi doğrulaması, teslimat gönderimi |
| `functions/get-delivery`, `functions/death-check` | Alıcının içeriği okuduğu sayfa ve güvenilir kişinin "hayatta / vefat" yanıtı |

## Nasıl çalışır

1. Kullanıcı giriş yapmazsa **7, 14, 21, 28. günlerde** e-posta ile uyarılır (en az 24 saat arayla).
2. **30 gün** doldu ve son uyarıdan **48 saat** geçtiyse karar verilir:
   - Güvenilir kişi tanımlıysa onlara "Kişi hayatta mı?" e-postası gider ve **7 gün** beklenir. Biri "hayatta" derse her şey sıfırlanır; "vefat" derse ya da 7 gün yanıt gelmezse devam edilir.
   - Güvenilir kişi yoksa doğrudan devam edilir.
3. Teslimatlar oluşturulur. İçeriğin **teslimat tarihi** varsa o tarihte, yoksa hemen gönderilir. Alıcıya, yalnızca ona özel bağlantı içeren bir e-posta gider.
4. Kullanıcı **herhangi bir anda giriş yaparsa** sayaç sıfırlanır; teslimatlar başlamış olsa bile bekleyenler iptal edilir.
5. **Tatil modu** (Güvenlik sayfası) geri sayımı en fazla 60 gün durdurur.

Her adım `engine_events` tablosuna yazılır (kullanıcı Güvenlik sayfasında görür).

## Kurulum adımları

### 1) Veritabanı
Supabase → **SQL Editor** → `001_init.sql` çalıştırıldıysa `002_engine.sql` dosyasının tamamını çalıştırın.

Uygulamanızın **yayın adresini** kaydedin (e-postalardaki bağlantılar buraya gider; `localhost` alıcılar için çalışmaz):

```sql
update public.engine_settings set app_url = 'https://SIZIN-ALAN-ADINIZ';
```

### 2) E-posta (SMTP)
Uygulamanın kendi e-postaları (teslimat, uyarı, yönetici giriş kodu) `info@organizeticaret.com` hesabından, `mail.organizeticaret.com` sunucusu (port 465) üzerinden gider. Ayarı tek komutla yapmak için `use-smtp.cmd` çalıştırın (şifreyi siz yazarsınız). Supabase'in kimlik doğrulama e-postaları (kayıt onayı, şifre sıfırlama) ayrıca panelde **Authentication > E-postalar > SMTP** bölümünde ayarlanır.
Spam'e düşmemesi için alan adında SPF, DKIM ve DMARC kayıtlarının bu sunucu için açık olması gerekir (barındırma panelinden).

### 3) Edge Function'ları yayınlayın
Proje klasöründe (Supabase CLI `npx` ile çalışır):

```bash
npx supabase@2 login
npx supabase@2 link --project-ref wjoymbjnixcqtweipnxc

npx supabase@2 secrets set SMTP_HOST=mail.organizeticaret.com SMTP_PORT=465 SMTP_USER=info@organizeticaret.com SMTP_PASS=SIFRENIZ
npx supabase@2 secrets set EMAIL_FROM="WillToYou <info@organizeticaret.com>"
npx supabase@2 secrets set CRON_SECRET=$(openssl rand -hex 24)
npx supabase@2 secrets set APP_URL=https://SIZIN-ALAN-ADINIZ

npx supabase@2 functions deploy engine-tick
npx supabase@2 functions deploy get-delivery
npx supabase@2 functions deploy death-check
```

`CRON_SECRET` değerini bir yere not edin (4. adımda lazım). `SUPABASE_URL` ve `SUPABASE_SERVICE_ROLE_KEY` fonksiyonlara Supabase tarafından otomatik verilir; **service role anahtarını hiçbir yere yazmanız gerekmez.**

### 4) Saatlik zamanlayıcı
Dashboard → **Database → Extensions** bölümünden `pg_cron` ve `pg_net` eklentilerini açın, sonra SQL Editor'da (kendi değerlerinizle):

```sql
select cron.schedule('willtoyou-engine', '0 * * * *', $$
  select net.http_post(
    url := 'https://wjoymbjnixcqtweipnxc.supabase.co/functions/v1/engine-tick',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'BURAYA_CRON_SECRET'),
    body := '{}'::jsonb
  );
$$);
```

Zamanlayıcıyı durdurmak için: `select cron.unschedule('willtoyou-engine');`

## Test etme (kendi hesabınızla)

Gerçek kişilere e-posta atmamak için **kendi e-posta adresinizle** bir kişi ekleyin, ona bir mektup yazın. Sonra SQL Editor'da:

```sql
-- 1) Sizi 8 gündür giriş yapmamış gibi göster → 1. uyarı gelir
update public.profiles
   set last_seen_at = now() - interval '8 days'
 where email = 'SIZIN_EMAILINIZ';
```

Motoru elle çalıştırın (terminalde):

```bash
curl -X POST https://wjoymbjnixcqtweipnxc.supabase.co/functions/v1/engine-tick \
  -H "x-cron-secret: BURAYA_CRON_SECRET"
```

Dönen JSON özetinde `warned: 1` görmelisiniz. Uygulamaya giriş yapınca sayaç sıfırlanır (Güvenlik sayfasındaki "Son hareketler"de görünür).

Tüm süreci denemek için `last_seen_at` değerini sırayla `interval '15 days'`, `'22 days'`, `'29 days'` yapıp motoru her seferinde çalıştırın; 4 uyarıdan sonra `last_warning_at` değerini 3 gün geriye alıp `last_seen_at`'i `'31 days'` yapın.

## Sınırlar (şimdilik)

- Yalnızca **e-posta** kanalı çalışır. SMS, WhatsApp, Telegram vb. kanallar teslimat kaydında `skipped / channel_not_supported` olarak görünür. Bunlar için ayrı sağlayıcı (ör. Twilio) bağlanmalıdır.
- E-posta şablonları Türkçe ve İngilizce hazırdır; diğer diller İngilizce'ye düşer (`_shared/templates.ts`).
- Uyarı günleri ve bekleme süreleri `public.engine_settings` tablosunda değiştirilebilir.
- Testler: `npm test` (karar mantığı, motorun uçtan uca akışı ve e-posta şablonları; gerçek veritabanına dokunmaz).
