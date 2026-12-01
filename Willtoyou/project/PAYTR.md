# PayTR ödeme entegrasyonu (Direkt API)

Üyelik (Gümüş / Platin / Altın, aylık, isteğe bağlı otomatik yenileme) ve hediye siparişleri PayTR **Direkt API** ile alınır.

## Nasıl çalışır
1. Uygulama `paytr-token` fonksiyonunu çağırır (oturum gerekir). **Tutar sunucuda hesaplanır**: üyelikte panelde girilen fiyat, hediyede sipariş kaydındaki fiyat. İstemciden tutar kabul edilmez. Fonksiyon `payments` tablosuna `pending` kayıt açar ve imzalı form alanlarını döner.
2. Uygulamadaki kart formu **doğrudan PayTR'ye** gönderilir (form hedefi `https://www.paytr.com/odeme`). Kart bilgisi WillToYou sunucusuna ve uygulamanın durumuna girmez. 3D Secure sayfası uygulama içindeki çerçevede açılır.
3. Sonuç, PayTR'nin **Bildirim URL**'sine yolladığı imzalı bildirimle gelir → `paytr-callback` imzayı doğrular → `paytr_fulfill()` ödemeyi **bir kez** uygular (üyelik süresi uzar / sipariş `paid` olur). Tutar uyuşmazsa uygulanmaz.
4. Uygulama `payments` durumunu 3 sn'de bir sorar; `paid` olunca pencere başarı gösterir.

## Aylık otomatik yenileme
- Kullanıcı ilk ödemede "Üyeliğim her ay otomatik yenilensin" kutusunu **kendisi işaretlerse** (varsayılan boş) PayTR kartı saklar ve bildirimde `utoken` yollar; `billing_profiles` tablosuna yalnızca bu belirteç yazılır.
- `subscription-renew` fonksiyonu saatlik çalışır (pg_cron `willtoyou-renew`): bitişine 1 günden az kalan üyelikler için kart listesinden `ctoken` alır, **3D'siz** (`non_3d=1`, `recurring_payment=1`) tahsil eder. Başarısız olursa 20 saat arayla en fazla 3 kez dener; 3. başarısızlıkta yenileme kapanır. Bu sürede üyelik 3 gün ek süreyle açık kalır, sonra `expire_subscriptions()` ücretsize döndürür.
- Kullanıcı Üyelik sayfasından yenilemeyi kapatıp açabilir (`set_auto_renew`).
- **Mağazada Non3D yetkisi PayTR'den açtırılmalıdır.** Kartın `require_cvv=1` olduğu durumlarda otomatik tahsilat yapılamaz (başarısız sayılır).

## Kurulum (bir kez)
1. `npx supabase@2 login`
2. `araclar\paytr-sirlari-ayarla.cmd` — merchant_id / key / salt değerlerini **sen yazarsın** (Supabase sırrı olarak saklanır).
3. Veritabanı: `015_payments.sql`, `016_subscription_expiry.sql`, `017_recurring.sql` (`npm run db:migrate` ya da SQL editörü).
4. Fonksiyonlar: `supabase\_deploy-functions.cmd`
5. **PayTR panelinde → Ayarlar → Bildirim URL:** `https://wjoymbjnixcqtweipnxc.supabase.co/functions/v1/paytr-callback`
6. Test modunda dene (varsayılan açık, gerçek para çekilmez). Canlıya geçerken: `npx supabase@2 secrets set PAYTR_TEST_MODE=0 --project-ref wjoymbjnixcqtweipnxc`

## Ayarlar (Supabase sırları)
| Sır | Anlamı |
|---|---|
| `PAYTR_MERCHANT_ID`, `PAYTR_MERCHANT_KEY`, `PAYTR_MERCHANT_SALT` | PayTR mağaza bilgileri |
| `PAYTR_TEST_MODE` | `1` test (varsayılan), `0` canlı |
| `PAYTR_PLAN_CURRENCY` | `TRY` (varsayılan): paketler dolar olarak gösterilir, ödeme anında güncel kurla TL'ye çevrilip **TL** tahsil edilir. `USD`: yalnızca PayTR hesabında dolar tahsilatı açıksa doğrudan dolar tahsil edilir. |

## Dolar fiyat, TL tahsilat (Frankfurter kuru)
Panelde ve uygulamada fiyatlar dolardır. PayTR hesabında dolar tahsilatı yokken ödeme şöyle yapılır: `paytr-token` sunucuda dolar fiyatı **Frankfurter** (`https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY`, günlük güncellenen kur) ile TL'ye çevirir, ödeme penceresi kullanıcıya TL tutarı ve kuru gösterir, PayTR'den TL çekilir. Kur `app_config` tablosunda (`fx_usd_try`) 6 saat önbelleğe alınır; API ulaşılamazsa 3 güne kadar son kur kullanılır, daha eskiyse ödeme başlatılmaz. Önceki kurdan %15'ten fazla sapan yeni kur reddedilir. Aylık yenilemede her ay o günün kuruyla TL tutar çekilir (kullanıcıya bu onay metninde söylenir). Her ödemenin kuru ve dolar tutarı `payments.ref` içinde saklanır.
| `CRON_SECRET` | Yenileme zamanlayıcısının kullandığı (motorla aynı) gizli anahtar |

## Doğrulanmamış varsayımlar (ilk canlı denemede kontrol edin)
- PayTR dokümanı bildirimde `utoken` alanını yalnızca kart saklama sayfasında anar. Gelmezse `payments.callback_fields` sütunu hangi alanların geldiğini gösterir; `billing_profiles` oluşmaz ve yenileme yapılmaz.
- Kart listesi (`capi/list`) yanıtı dizi ya da anahtarlı nesne gelebilir; ikisi de işlenir.

## Dikkat
- **Google Play:** Uygulama içinde satılan dijital üyelikler için Google Play Faturalandırma zorunlu olabilir; PayTR ile üyelik satışı mağaza reddine yol açabilir. Fiziksel hediyelerde sorun yoktur.
- Play "Veri güvenliği" formunda ödeme bilgisi PayTR tarafından işlenir olarak beyan edilmelidir.
- PayTR'nin istediği sözleşme sayfaları (mesafeli satış, iade, gizlilik) yayında olmalıdır.

## Ülkeye göre dil ve gösterim para birimi
`geo` fonksiyonu (oturum gerekmez) ziyaretçinin IP'sinden ülkeyi bulur (önce barındırıcı başlığı `cf-ipcountry`, yoksa `api.country.is`, o da olmazsa `ipwho.is`, o da olmazsa cihazın bölge kodu) ve o ülkeye göre varsayılan dili ve **gösterim** para birimini, ayrıca güncel kurları döner. IP kaydedilmez. İstemci (`CurrencyContext`) kullanıcı dili ya da para birimini kendisi seçmediyse bunları uygular; kullanıcı Ayarlar ya da Üyelik sayfasından değiştirirse otomatik güncelleme durur. Türkiye ve kuru olmayan para birimlerinde (Rusya, Suudi Arabistan vb.) USD gösterilir. Ülke tablosu: `supabase/functions/_shared/geo.ts`. Ödeme her zaman TL'dir.
