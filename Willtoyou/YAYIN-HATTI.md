# Yayın hattı: tek komutla Play ve TestFlight

Kod hazır (`.github/workflows` ve `codemagic.yaml`). Çalışması için aşağıdaki **bir kerelik** kurulumlar gerekir.

## 0. GitHub'a yükleme (bir kez)
1. GitHub'da **özel (private)** bir depo aç (ör. `willtoyou`). README ekleme.
2. Bilgisayarda bu klasörde:
   ```
   git remote add origin https://github.com/KULLANICI/willtoyou.git
   git push -u origin main
   ```
   (Ya da bana depo adresini ver, ben yaparım. Giriş için GitHub'ın kendi penceresi açılır.)
3. Depo > Settings > Branches > **main** için "Require status checks (CI)" ve "Require a pull request" aç. Böylece testi geçmeyen kod ana dala giremez.

## 1. Android hattı (GitHub Actions)
Depo > Settings > Secrets and variables > Actions > **New repository secret**:

| Ad | Değer |
|---|---|
| `VITE_SUPABASE_URL` | `.env` dosyasındaki adres |
| `VITE_SUPABASE_ANON_KEY` | `.env` dosyasındaki herkese açık anahtar |
| `VITE_PUBLIC_URL` | Alan adı hazır olunca web adresi |
| `ANDROID_KEYSTORE_BASE64` | İmza anahtarının base64 hâli: PowerShell'de `[Convert]::ToBase64String([IO.File]::ReadAllBytes("project\android\willtoyou-upload.jks"))` |
| `ANDROID_KEYSTORE_PASSWORD` | `araclar\YEDEKLE-imza-anahtari.txt` içindeki şifre |
| `ANDROID_KEY_ALIAS` | `willtoyou-upload` |
| `PLAY_SERVICE_ACCOUNT_JSON` | Play Console > Setup > API access > servis hesabı anahtarı (JSON içeriği) |

Sonra yayın için tek komut:
```
git tag v1.0.1
git push origin v1.0.1
```
Hat: testleri çalıştırır → AAB'yi imzalar → Play **iç test** kanalına yükler. Sürüm kodu her çalışmada otomatik artar.

## 2. iOS hattı (Codemagic, Mac gerekmez)
1. codemagic.io'ya GitHub ile giriş yap, depoyu ekle (**"Use codemagic.yaml"** seç).
2. Apple Developer hesabında: Users and Access > Integrations > **App Store Connect API** anahtarı oluştur (Admin yetkisi). Codemagic > Teams > Integrations > **App Store Connect** altına `WillToYou-ASC` adıyla ekle.
3. App Store Connect'te `com.willtoyou.app` paket adıyla yeni uygulama kaydı aç.
4. Codemagic > Environment variables: `willtoyou_env` grubuna `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_PUBLIC_URL`.
5. Yayın: aynı etiket (`git push origin v1.0.1`) iOS hattını da tetikler → derler, imzalar, **TestFlight**'a yükler.

Apple'ın incelemesini (1–3 gün) başlatmak için App Store Connect'te "İncelemeye gönder"e basılır; bunu hiçbir araç otomatikleştiremez.

## 3. Veritabanı değişiklikleri
Yeni bir SQL dosyası `project/supabase/migrations/` içine konulur, sonra:
```
cd project
npm run db:migrate
```
Yalnızca uygulanmamış dosyaları sırayla uygular. Durumu görmek: `npm run db:migrate -- --list`.

## 4. Telefonda otomatik gezinme testi (Maestro)
Telefon USB ile bağlıyken (`adb devices` listelemeli):
```
maestro test -e TEST_EMAIL=... -e TEST_PASSWORD=... project/tests-e2e/maestro/gezinme.yaml
```
Maestro kurulumu: https://maestro.mobile.dev (Java gerekir, bu bilgisayarda var).
