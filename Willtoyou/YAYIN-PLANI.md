# WillToYou – Yayın Planı (senin seçimlerinle)

Her satırda: **iş**, **seçtiğin seviye**, **kim yapar**, **neye bağlı**, **durum**.
Durum kutularını işlendikçe birlikte işaretleyeceğiz.

## DURUM (24 Ekim, otomatik çalışma sonrası)

**Tamamlandı**
- **Hediye marketi (25 Ekim):** ürün kataloğu, hediye seçimi (kime, ne zaman, not, adres), yönetici sayfası (ürün ekle/fiyatla/kapat, seçimleri izle), 7 dil, güvenlik testleri. **Ödeme ve tedarikçi bağlantısı YOK**: seçimler kaydedilir, gönderim yapılmaz. 5 örnek ürün yer tutucudur (yönetici panelinden "Örnek" etiketli)
- "Vefat" geçen kullanıcı metinleri yumuşatıldı; eski ve yanlış kalmış cümleler (30 gün/4 uyarı, resmi kaynaktan doğrulama) düzeltildi. Güvenilir kişiye giden e-posta ve onay sayfası bilerek açık bırakıldı
- 0.1 Yerel Git deposu kuruldu (GitHub'a gönderilmesi hesabı bekliyor, bkz. YAYIN-HATTI.md)
- 0.3 Yeni imza anahtarı üretildi; eskisi yedekte. Şifre: `araclar\YEDEKLE-imza-anahtari.txt` (iki yere yedekle, sonra sil)
- 3.4 Kod temizliği: 5 ölü bileşen silindi, tür uyarıları 77 → 0
- 3.2 `npm run db:migrate` ile veritabanı değişiklikleri tek komutla (001–008 uygulandı)
- 3.5 Ön denetim: Supabase güvenlik danışmanı çalıştırıldı, 008 ile düzeltildi; teslimat bağlantıları 180 günde kapanıyor
- 3.6 Motor nabzı + uyarı e-postası + haftalık rapor + uygulama hata kaydı + yönetici "Uygulama hataları" sayfası
- 3.3 30 birim testi + 5 tarayıcı testi (telefon boyutunda); Maestro telefon testleri yazıldı (telefonda henüz çalıştırılmadı)
- 3.1 Capacitor 8 + hedef API 36 hazır ama ayrı dalda (`capacitor-8`), telefonda denenmeden ana dala alınmadı
- 4.1/4.2 Android ve iOS yayın hattı dosyaları hazır (kurulum adımları: YAYIN-HATTI.md)
- 5.1 Mağaza metinleri 7 dilde + veri güvenliği cevapları hazır (`magaza/`); ekran görüntüleri alan adı/hesap sonrası
- 2.3 Hukukçu için veri envanteri ve soru listesi hazır (`hukuk/`)
- MobSF puanı **85**, "Yüksek" bulgu yok, izin yalnızca internet (sürüm 1.1.0, hediye marketli yeni APK de aynı)
- Güncel dosyalar: `CIKTI\WillToYou-1.1.0-release.apk` ve `CIKTI\WillToYou-1.1.0.aab` (sürüm kodu 3, aynı imza anahtarı; eski sürümlerin üstüne kurulur)

**Senden bekleyenler**
- **Market için gerçek iş kararları:** ödeme sağlayıcısı (iyzico/Stripe), tedarikçi anlaşması, iade koşulları (hukukçu), ürün listesi ve fiyatları. Mağaza açıklamasına marketi ödeme açılana kadar yazma (yanıltıcı olur)
- GitHub hesabı → depoyu gönder
- 0.2 Anahtarları yenile: Supabase service-role, e-posta (SMTP) şifresi, yönetici şifresi (panellerden)
- Alan adı, Supabase Pro, D-U-N-S, kurumsal Play/Apple hesapları, hukukçu, Firebase
- **KARAR: Supabase bölgesi.** Proje Hindistan'da (Mumbai). TR/AB kullanıcıları için Frankfurt'a taşımak önerilir (gerçek kullanıcıdan önce)
- Telefonda yeni APK denemesi (yeni imza: önce eski uygulamayı kaldır)

---

## 1. Hemen yapılabilecekler (bana bağlı, senden sadece onay/hesap)

| ☐ | # | İş | Seviye | Kim | Not |
|---|---|---|---|---|---|
| ☐ | 0.1 | Projeyi özel GitHub deposuna almak, ana dalı korumak, her değişiklikte otomatik test | Kalıcı | Ben | Senden: GitHub hesabı (özel depo açma izni) |
| ☐ | 0.2 | Sohbette geçen tüm anahtarları yenilemek (Supabase service-role, e-posta şifresi, yönetici şifresi, cron şifresi) | Kalıcı | Ben + sen | Senden: Supabase paneline ve e-posta hesabına giriş, yeni değerler parola yöneticinde |
| ☐ | 0.3 | Yeni imza anahtarı üretmek, iki ayrı yerde yedeklemek | Kalıcı | Ben üretirim, sen yedeklersin | Play'e ilk yüklemeden ÖNCE yapılmalı |
| ☐ | 3.1 | Capacitor 8'e geçiş + hedef API 36, MobSF ile yeniden ölçüm | Kalıcı | Ben | Telefonda test gerekir |
| ☐ | 3.3 | Otomatik testler: telefonda Maestro (tüm butonlar), web için Playwright | Kalıcı | Ben | Telefon USB ile bağlıyken yazılır |
| ☐ | 3.4 | Ölü kod ve 77 tür uyarısı temizliği | Kalıcı | Ben | |
| ☐ | 3.2 | Veritabanı değişikliklerini komutla otomatik uygulamak | Kalıcı | Ben | 0.1'den sonra |
| ☐ | 3.6 | Hata izleme (kişisel veri toplamadan), motor nabız kontrolü, haftalık rapor e-postası | Kalıcı | Ben | Senden: izleme servisi hesabı |
| ☐ | 6.x | Yedek: an'a dönüş yedek, video dış yedeği, ayda bir geri yükleme testi | Kalıcı | Ben | Supabase Pro gerekir (1.3) |

## 2. Senin yapman gerekenler (hesap, ödeme, karar)

| ☐ | # | İş | Seviye | Not |
|---|---|---|---|---|
| ☐ | 1.1 | **Alan adı satın almak** | Sonraya bıraktın | **ENGEL:** aşağıdaki 5 iş buna bağlı |
| ☐ | 1.3 | Supabase Pro planına geçmek (+ test projesi açılmaz, "Orta" seçtin) | Orta | Duraklamayı ve yedek ihtiyacını çözer |
| ☐ | 2.1 | Şirket adına Google Play kurumsal hesabı (D-U-N-S numarası al) | Kalıcı | D-U-N-S birkaç gün sürebilir, hemen başlat |
| ☐ | 2.2 | Şirket adına Apple Developer hesabı (yıllık 99 dolar) | Kalıcı | D-U-N-S aynı numara |
| ☐ | 2.3 | Hukukçu bul: gizlilik politikası, kullanım şartları, KVKK/GDPR | Kalıcı | Ben metne yerleştiririm ve onay kaydını kodlarım |
| ☐ | 3.7 | Firebase hesabı + Apple push anahtarı | Kalıcı | iOS kısmı 2.2'ye bağlı |
| ☐ | 3.5 | Bağımsız sızma testi için bir firma seç | Kalıcı | Ben önce kendi ön denetimimi yaparım |

## 3. Alan adı alınınca açılan işler

| ☐ | # | İş | Seviye | Kim |
|---|---|---|---|---|
| ☐ | 1.2 | Web barındırma (uygulamanın web sürümü, mektup açma sayfası, gizlilik ve hesap silme sayfaları) | Sonra kararlaştırılacak | Ben |
| ✔ | 1.4 | Kendi alan adından e-posta (info@organizeticaret.com SMTP) + Supabase Auth özel SMTP. Kalan: SPF/DKIM/DMARC kayıtlarının doğrulanması | Orta | Ben komut verir, sen DNS kaydı eklersin |
| ☐ | 1.5 | App Links / Universal Links: e-posta bağlantıları uygulamayı açsın | Kalıcı | Ben |
| ☐ | 2.3b | Hukuki metinlerin web adresi ve hesap silme sayfası | Kalıcı | Ben |
| ☐ | 4.1 | Android otomatik hat: GitHub Actions → AAB → Play iç test | Kalıcı | Ben |
| ☐ | 4.2 | iOS otomatik hat: Codemagic → TestFlight (iOS yazılımcısıyla) | Kalıcı | Ben + iOS yazılımcısı |
| ☐ | 5.1 | Mağaza içeriği: 7 dilde açıklama + otomatik ekran görüntüsü, form taslakları | Kalıcı | Ben |

## 4. Yayın

| ☐ | # | İş | Seviye |
|---|---|---|---|
| ☐ | 5.2 | Play: iç test → herkese açık (kapalı test ve kademeli açılma yok) | Orta |
| ☐ | 5.3 | Apple: TestFlight → inceleme (1–3 gün) | — |
| ☐ | 2.4 | Ödeme: "Yakında" etiketli abonelik ekranı olduğu gibi kalıyor | Geçici |

## 5. İlk sürümden sonra

| ☐ | İş | Seviye |
|---|---|---|
| ☐ | Hediye marketi (katalog, sepet, ödeme, tedarikçi, mektupla birlikte hediye) | Kalıcı, ayrı proje |
| ☐ | WhatsApp ve SMS ile gönderim | Karar bekliyor |

---

## Dikkat etmen gereken 4 nokta (seçimlerinden çıkan)

1. **E-posta artık kendi alan adından gidiyor** (`info@organizeticaret.com`). Spam'e düşmemesi için alan adında SPF, DKIM ve DMARC kayıtları açık olmalı.
2. **Ödemeyi "Yakında" bırakmak Google/Apple incelemesinde risk.** Satın alınamayan plan gösterilmesi "yanıltıcı" bulunup reddedilebilir. Ücretsiz plan ve pasif düğmeyle çıkarsak en azından "özellik yakında" gibi bir açıklamayla netleştirmek gerekir. İstersen abonelik sayfasını ilk yayında tamamen gizleyen küçük bir değişiklik yaparım.
3. **Yedek (Pro) olmadan kapalı olan işler.** Supabase Pro'ya geçmeden an'a dönüş yedeği ve duraklama koruması yok. Ücretsiz planda proje bir hafta kullanılmazsa durur, motor da durur.
4. **Test projesi açılmadı.** Orta seçtiğin için denemeler canlı veritabanında yapılacak. Gerçek kullanıcı gelmeden önce bunu gözden geçirelim.

## Önerilen başlangıç sırası

1. Sen: GitHub hesabı aç, D-U-N-S başvurusunu başlat, alan adını al (en uzun beklemeli işler).
2. Ben: 0.1 → 0.2/0.3 → 3.4 → 3.1 → 3.3 → 3.6 (sen beklemeden).
3. Alan adı gelince: 1.2 → 1.4 → 1.5 → 4.1 → 5.1.
