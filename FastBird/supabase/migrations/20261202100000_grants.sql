/*
  # Tablo ve fonksiyon erişim izinleri (GRANT)

  Yeni Supabase projelerinde SQL ile oluşturulan tablolara `anon` / `authenticated`
  rolleri için otomatik izin verilmez; izin yokken uygulamadaki her sorgu
  "permission denied for table ..." (42501) hatasıyla düşer.

  Burada EN AZ YETKİ ilkesiyle yalnızca gereken izinler verilir. Hangi satıra
  erişilebileceğini RLS politikaları belirlemeye devam eder.

  Bu dosya tekrar çalıştırılabilir (idempotent).
*/

-- Şema kullanımı
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Sunucu tarafı (service role): tam erişim
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Herkese açık içerik: giriş yapmamış kullanıcılar da ana sayfa slaytlarını/kampanyayı görür
GRANT SELECT ON slides, campaigns TO anon;

-- Giriş yapmış kullanıcılar
GRANT SELECT, INSERT, UPDATE ON profiles TO authenticated;                       -- kayıt + profil düzenleme
GRANT SELECT, INSERT, UPDATE, DELETE ON slides, campaigns TO authenticated;      -- yazma yalnızca admin (RLS)
GRANT SELECT ON courier_status, courier_requests, request_offers TO authenticated; -- yazma yalnızca RPC fonksiyonlarıyla

-- RPC fonksiyonları (SECURITY DEFINER; kendi içlerinde auth.uid() kontrolü yapar)
GRANT EXECUTE ON FUNCTION
  register_courier_vehicles(text[]),
  set_courier_online(boolean, double precision, double precision, text),
  update_courier_location(double precision, double precision),
  create_courier_request(text, text, double precision, double precision, text, double precision, double precision, timestamptz),
  cancel_courier_request(uuid),
  set_request_agreement(uuid, boolean),
  get_request_courier(uuid),
  dispatch_next(uuid),
  respond_offer(uuid, boolean),
  get_offer_details(uuid)
TO authenticated;

-- Ana sayfadaki "şu an N kurye çevrimiçi" sayısı giriş yapmamış kullanıcılara da gösterilir
GRANT EXECUTE ON FUNCTION count_online_couriers(text, double precision, double precision, double precision) TO anon, authenticated;

-- RLS politikalarının içinde kullanılan yardımcı fonksiyonlar
GRANT EXECUTE ON FUNCTION fb_is_admin(), fb_has_offer_for(uuid), fb_owns_request(uuid) TO authenticated;
