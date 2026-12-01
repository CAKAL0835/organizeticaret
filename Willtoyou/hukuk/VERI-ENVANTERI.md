# WillToYou – Veri Envanteri (hukukçu için)

Bu belge, gizlilik politikası, kullanım şartları ve KVKK/GDPR aydınlatma metinlerinin **uygulamanın gerçekte yaptığıyla uyumlu** yazılabilmesi için hazırlandı. Kod incelenerek yazıldı; hukuki görüş değildir.

## 1. Hizmetin özeti
Kullanıcı mektup, video ve günlük hazırlar; bunları kendi seçtiği kişilere (alıcılara) bırakır. Kullanıcı, belirlediği süre boyunca ve tüm e-posta uyarılarına rağmen uygulamaya şifresiyle girmezse içerikler alıcılara gönderilir. İsteğe bağlı güvenilir kişi, kullanıcı adına "hayattayım" diyerek gönderimi durdurabilir veya durumu doğrulayabilir.

## 2. İşlenen veriler
| Veri | Kimin | Nerede tutulur | Amaç | Not |
|---|---|---|---|---|
| Ad soyad, e-posta, telefon, parola (şifreli karma) | Kullanıcı | Supabase Auth + `profiles` | Hesap, uyarı e-postaları | Parola yalnızca karma olarak |
| Dil, plan, son giriş zamanı, uyarı sayısı, hesap durumu | Kullanıcı | `profiles` | Teslimat motoru | |
| Kullanıcının seçtiği hareketsizlik süresi ve uyarı sayısı, vefat/teslimat onayı tarihi | Kullanıcı | `profiles` (`inactivity_days`, `warning_count`, `consent_at`) | Açık rıza kaydı | Onay metninin sürümü henüz saklanmıyor |
| Mektup, günlük, video açıklaması (metin) | Kullanıcı | Supabase Postgres | Hizmetin kendisi | Özel nitelikli veri içerebilir |
| Videolar | Kullanıcı | Supabase Storage (özel kova) | Hizmetin kendisi | Alıcıya 6 saatlik imzalı bağlantıyla gösterilir |
| **Alıcı ve güvenilir kişi bilgileri** (ad, e-posta, telefon, sosyal hesap adı, yakınlık) | **Üçüncü kişiler** | `contacts` | Teslimat | Bu kişilerin kendisi uygulamaya kayıtlı değil; **aydınlatma/rıza sorunu** |
| Teslimat kayıtları (kime, ne zaman, durum) | Alıcılar | `deliveries` | Teslimat izleme | |
| **Hediye seçimleri** (hangi ürün, kime, ne zaman, hediye notu, alıcının teslimat adresi - isteğe bağlı) | Kullanıcı ve **alıcı (üçüncü kişi)** | `gift_orders` | Hediye marketi | Ödeme henüz yok. Adres kullanıcı tarafından girilir; alıcıdan onay alınmadan işlenir. **Aydınlatma sorusu** |
| Ürün kataloğu | — | `gift_products` | Hediye marketi | Kişisel veri içermez; tedarikçi bilgisi yalnızca yöneticiye görünür |
| Olay kayıtları (uyarı gönderildi, hesap durumu değişti) | Kullanıcı | `engine_events` | Denetim | |
| Yönetici işlem kaydı | Yöneticiler | `admin_audit` | Güvenlik | |
| Uygulama hata kayıtları | Anonim | `client_errors` | Hata ayıklama | E-posta ve belirteçler silinir, kimlik tutulmaz |
| Cihazdan: rehber (kullanıcı tek tek seçer), konuşma-yazı (mikrofon, yalnızca "Konuşarak yaz" basılınca) | Kullanıcı | **Saklanmaz**; yalnızca seçilen ad/numara ve yazıya çevrilen metin forma düşer; ses kaydı tutulmaz | Kolaylık | Rehber izni **verilmez**; mikrofon izni yalnızca sesle yazma için istenir, ses cihazın ses tanıma servisince (ör. Google) işlenir — gizlilik metninde belirtilmeli |

Yok: reklam kimliği, izleyici (tracker), konum, analitik/davranış verisi.

## 3. Kimlere aktarılıyor (veri işleyenler)
| Sağlayıcı | Ne için | Konum |
|---|---|---|
| **Supabase** | Veritabanı, dosya depolama, kimlik doğrulama, sunucu fonksiyonları | Proje bölgesi: **ap-south-1 (Mumbai, Hindistan)** |
| **Kendi e-posta sunucusu (mail.organizeticaret.com)** | E-posta gönderimi (kayıt onayı, uyarı, teslimat) | Sunucu barındırma konumuna göre (netleştirilecek) |
| **PayTR** | Kart ödemesi (kart bilgisi doğrudan PayTR'ye gider, WillToYou'da saklanmaz; yenileme için yalnızca kart belirteci tutulur) | Türkiye |
| **api.country.is / ipwho.is** (yalnızca barındırıcı ülke bilgisini vermezse) | IP adresinden ülke bulma (dil ve para birimi varsayılanı için). IP yalnızca bu istek sırasında iletilir, WillToYou'da kaydedilmez | Küresel |
| **Frankfurter (api.frankfurter.dev)** | Döviz kuru (kişisel veri gönderilmez; yalnızca sunucudan kur sorulur) | Avrupa |
| Google (giriş) | "Google ile giriş" web sürümünde | ABD |
| Cloudflare / barındırma (planlanan) | Web sayfaları | Küresel |

**Hukukçuya soru 1:** Kullanıcıların çoğunluğu Türkiye ve Avrupa'da olacaksa, verinin **Hindistan'da** tutulması KVKK m.9 ve GDPR bölüm V (yurt dışı aktarım) açısından uygun mu? Alternatif: Supabase projesini Frankfurt (eu-central-1) bölgesine taşımak. **Kullanıcı gelmeden önce yapılması en kolay iş budur.**

## 4. Saklama ve silme
- Kullanıcı uygulama içinden "Hesabı sil" ile hesabını, tüm içeriğini ve videolarını kalıcı siler (e-posta onayı ister).
- Teslimat bağlantıları gönderimden **180 gün** sonra kapanır.
- Teslimat tamamlandıktan sonra içerik ve alıcı bilgileri kullanıcı silene kadar saklanır. **Karar gerekli:** teslimattan sonra otomatik silme süresi.
- Hesap "vefat etmiş" sayıldıktan sonra verilerin saklama süresi tanımlı değil. **Karar gerekli.**
- Yedekler: Supabase Pro günlük yedek (planlanan); silinen veri yedekte kalabilir.

## 5. Hukukçunun cevaplaması gereken sorular
1. **Açık rıza:** Kullanıcı, kurulumda "süre dolarsa içeriklerim seçtiğim kişilere gönderilir" onayını işaretliyor. Bu onay metni yeterli mi? Sürümlü kayıt (hangi metin, ne zaman) tutulması gerekir mi?
2. **Üçüncü kişiler:** Alıcıların ve güvenilir kişilerin e-postası/telefonu kullanıcı tarafından giriliyor; bu kişiler uygulamaya hiç katılmadan veri işleniyor. Aydınlatma yükümlülüğü kim tarafından, nasıl yerine getirilir (ilk e-postada bilgilendirme yeterli mi)?
3. **Ölüm sonrası veri:** Vefat etmiş kişinin verileri KVKK/GDPR kapsamında mı? Mirasçıların talepleri nasıl karşılanır?
4. **Özel nitelikli veri:** Mektup/günlük içeriği sağlık, din, siyasi görüş gibi veriler içerebilir. Ek önlem veya ek aydınlatma gerekir mi?
5. **Yanlış tetikleme riski:** Kullanıcı hayatta olduğu hâlde (ör. uzun hastanede, e-postalar spam'e düşmüş) içerikler gönderilirse sorumluluk dağılımı ve kullanım şartlarında feragat metni nasıl olmalı?
6. **Güvenilir kişinin doğrulaması:** Kişi "vefat etti" diyerek gönderimi hızlandırabiliyor. Kötüye kullanım için hukuki uyarı/sorumluluk metni gerekir mi?
7. **Çocuklar:** Alt yaş sınırı (18? 13?) ve veli izni.
8. **Ödeme (ileride):** Abonelik ve iade şartları (mesafeli satış, Apple/Google kuralları).
9. **Hediye marketi (ileride ödeme açılınca):** Fiziksel ürün satışı için mesafeli satış sözleşmesi, ön bilgilendirme, cayma hakkı ve iade şartları nasıl kurulmalı? Hediye, gönderim anında kullanıcı hayatta değilken alıcıya teslim edildiğinde, siparişin sahibi ölmüş olduğundan satıcı olarak sorumluluk ve iade nasıl işler? Alıcının adresini alıcıdan isteme e-postası için aydınlatma metni.
10. **Veri sorumlusu:** Şirket unvanı, VERBİS kaydı, irtibat kişisi, iletişim e-postası/adresi.

## 6. Mağazalar için gerekenler
- Herkese açık **gizlilik politikası adresi** (alan adı gelince).
- Herkese açık **hesap silme talebi adresi** (Google Play şartı; uygulama içi silme zaten var).
- Veri güvenliği formu taslağı: `magaza/MAGAZA-METINLERI.md` içinde.
