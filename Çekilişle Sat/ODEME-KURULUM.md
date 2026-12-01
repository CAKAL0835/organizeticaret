# PayTR ödeme kurulumu (Direkt API)

Mağaza **canlı moddadır**; ödeme gerçek para çeker. Test moduna alınmaz (`PAYTR_TEST_MODE=0`).

## Nasıl çalışır
1. Kullanıcı bilet seçer → `create_order` sunucuda tutarı hesaplayıp bekleyen sipariş açar.
2. Ödeme ekranı `paytr-create-payment` fonksiyonundan **imzalı form alanlarını** alır. Tutar sunucuda hesaplanır, istemciden alınmaz.
3. Uygulama kart alanlarını ekleyip formu **doğrudan PayTR'ye** gönderir (kart bilgisi sunucumuza/veritabanımıza gitmez, saklanmaz). 3D Secure aynı pencerede tamamlanır.
4. PayTR sonucu `paytr-callback` fonksiyonuna imzalı bildirimle gönderir. İmza, tutar ve test modu doğrulanır; ancak o zaman `fulfill_order` biletleri verir ve kullanıcıya bildirim düşer.
5. Başarısız ödeme nedeni kullanıcıya bildirim olarak bırakılır. Bilet kalmadan alınan ödeme `audit_log`'a `paytr_refund_needed` olarak yazılır (iade gerekir).

## Kurulum adımları
1. **Gizli anahtarlar:** `supabase\set-paytr-secrets.cmd` çalıştırılır (mağaza no, parola, gizli anahtar sorulur; dosyaya yazılmaz). Kontrol: Supabase > Edge Functions > Secrets içinde `PAYTR_MERCHANT_ID`, `PAYTR_MERCHANT_KEY`, `PAYTR_MERCHANT_SALT`, `PAYTR_TEST_MODE` (isteğe bağlı) görünmeli.
2. **PayTR paneli > Bildirim URL:** `https://uxgkgrmxnidxlwotefgp.supabase.co/functions/v1/paytr-callback`
3. **Fonksiyonlar** (değiştirilirse yeniden yayınlanır): `npx supabase functions deploy paytr-create-payment paytr-callback paytr-return --use-api --project-ref uxgkgrmxnidxlwotefgp`
4. **İlk deneme:** en düşük tutarlı bir ilanla kendi kartınızla; gerçek çekim olur, PayTR panelinden iade edilir.

## Bilinmesi gerekenler
- Fiyatlar dolar ($) tutulur ve uygulamada dolar gösterilir. Ödeme anında `paytr-create-payment`, güncel dolar/TL kurunu Frankfurter'dan (https://github.com/lineofflight/frankfurter, merkez bankası kaynaklı, günde bir güncellenir) alır ve kartdan o TL tutarı çeker. Kur ödeme anında alınır; TL tutarı (kuruş) `merchant_oid` içine gömülür ve bildirimde buradan doğrulanır. Kur alınamazsa ödeme başlamaz (sabit kura düşülmez).
- Ekranda para birimi: kullanıcının ülkesi IP'den algılanır (api.country.is, yedek ipwho.is, son çare cihaz bölgesi), ülkenin para birimi Frankfurter kuruyla gösterilir (lib/currency.ts, contexts/CurrencyContext.tsx). Ayarlar > Para birimi'nden elle seçilebilir. Gösterilen tutar yaklaşıktır; PayTR yalnızca TL tahsil ettiğinden kartdan TL çekilir.
- İsteğe bağlı gizli değişkenler: `FX_MARGIN_PERCENT` (kur güvenlik payı, varsayılan 0), `FX_API_URL` (Frankfurter'ı kendi sunucunuzda çalıştırırsanız adresi).
- Sonuç, sipariş durumunun (`orders.status`) `paid` olmasıyla belirlenir; WebView yönlendirmesi sonucu belirlemez.
- Geçici (beklemede) siparişler biriktiğinde yönetici panelinden değil SQL ile temizlenir.
