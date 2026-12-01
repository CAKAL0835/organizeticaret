/*
  # FastBird — Gerçek kurye eşleştirme sistemi

  Akış:
  1. Talep eden kişi `create_courier_request` ile talep oluşturur (alış noktası koordinatlı).
  2. `dispatch_next` en yakından uzağa doğru SIRAYLA tek bir kuryeye teklif (offer) açar.
     Her teklifin süresi 10 saniyedir. Süre dolunca bir sonraki en yakın kuryeye geçilir.
     Liste bittiğinde yeni tur başlar (reddedenler hariç) — biri kabul edene ya da
     arama süresi (15 dk) dolana kadar devam eder.
  3. Kurye `respond_offer` ile kabul eder / vazgeçer. Kabul edince talep edenin
     telefonu kuryeye döner ve uygulama otomatik arama ekranını açar.

  Tablolar:
  - courier_status   : kuryenin araç türleri, çevrimiçi durumu, canlı konumu, push token'ı, üyelik bitişi
  - courier_requests : kurye talepleri
  - request_offers   : her talep için kuryelere sırayla gönderilen teklifler (10 sn)
*/

-- ---------------------------------------------------------------------------
-- Yardımcı: iki koordinat arası mesafe (km, Haversine)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fb_distance_km(lat1 double precision, lng1 double precision,
                                          lat2 double precision, lng2 double precision)
RETURNS double precision
LANGUAGE sql IMMUTABLE AS $$
  SELECT 6371 * 2 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ));
$$;

-- ---------------------------------------------------------------------------
-- courier_status
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courier_status (
  courier_id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  vehicle_types text[] NOT NULL DEFAULT '{}',
  is_online boolean NOT NULL DEFAULT false,
  latitude double precision,
  longitude double precision,
  location_updated_at timestamptz,
  push_token text,
  membership_expires_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_courier_status_online ON courier_status(is_online) WHERE is_online;

ALTER TABLE courier_status ENABLE ROW LEVEL SECURITY;

-- Kurye yalnızca kendi satırını görür. Yazma işlemleri sadece aşağıdaki RPC'lerle.
CREATE POLICY "Courier reads own status"
  ON courier_status FOR SELECT TO authenticated
  USING (auth.uid() = courier_id);

-- ---------------------------------------------------------------------------
-- courier_requests
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courier_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  courier_type text NOT NULL,
  pickup_address text NOT NULL,
  pickup_lat double precision NOT NULL,
  pickup_lng double precision NOT NULL,
  dropoff_address text NOT NULL,
  dropoff_lat double precision,
  dropoff_lng double precision,
  scheduled_for timestamptz,
  status text NOT NULL DEFAULT 'searching'
    CHECK (status IN ('searching', 'accepted', 'agreed', 'completed', 'no_courier', 'cancelled')),
  round integer NOT NULL DEFAULT 1,
  accepted_courier_id uuid REFERENCES profiles(id),
  accepted_at timestamptz,
  search_deadline timestamptz NOT NULL DEFAULT now() + interval '15 minutes',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_courier_requests_requester ON courier_requests(requester_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_courier_requests_courier ON courier_requests(accepted_courier_id, created_at DESC);

CREATE TRIGGER update_courier_requests_updated_at
  BEFORE UPDATE ON courier_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE courier_requests ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- request_offers
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS request_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES courier_requests(id) ON DELETE CASCADE,
  courier_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  round integer NOT NULL,
  position integer NOT NULL,              -- talep içinde kaçıncı kurye (1, 2, 3...)
  distance_km double precision NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'declined', 'timeout', 'cancelled')),
  sent_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  responded_at timestamptz,
  push_sent boolean NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_request_offers_request ON request_offers(request_id, sent_at DESC);
CREATE INDEX IF NOT EXISTS idx_request_offers_courier_pending ON request_offers(courier_id) WHERE status = 'pending';

ALTER TABLE request_offers ENABLE ROW LEVEL SECURITY;

-- Policies (request_offers tablosu tanımlandıktan sonra)
-- İki tablo birbirine bakıyor; politikalar birbirini çağırıp sonsuz döngüye
-- girmesin diye kontroller RLS'i atlayan SECURITY DEFINER fonksiyonlarda.
CREATE OR REPLACE FUNCTION fb_has_offer_for(p_request_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM request_offers
                  WHERE request_id = p_request_id AND courier_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION fb_owns_request(p_request_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM courier_requests
                  WHERE id = p_request_id AND requester_id = auth.uid());
$$;

CREATE POLICY "Requester reads own requests"
  ON courier_requests FOR SELECT TO authenticated
  USING (auth.uid() = requester_id);

CREATE POLICY "Offered courier reads request"
  ON courier_requests FOR SELECT TO authenticated
  USING (fb_has_offer_for(id));

CREATE POLICY "Courier reads own offers"
  ON request_offers FOR SELECT TO authenticated
  USING (auth.uid() = courier_id);

CREATE POLICY "Requester reads offers of own requests"
  ON request_offers FOR SELECT TO authenticated
  USING (fb_owns_request(request_id));

-- Canlı güncellemeler (Realtime)
ALTER PUBLICATION supabase_realtime ADD TABLE courier_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE request_offers;

-- ---------------------------------------------------------------------------
-- Kurye RPC'leri
-- ---------------------------------------------------------------------------

-- Kurye üyeliğini ve araç türlerini kaydeder.
-- NOT: Ödeme henüz gerçek bir ödeme sağlayıcısına bağlı değil. Gerçek ödeme
-- entegre edildiğinde üyelik süresi ödeme sağlayıcısının webhook'u ile (service role)
-- uzatılmalı ve bu fonksiyon üyelik süresine dokunmamalıdır.
CREATE OR REPLACE FUNCTION register_courier_vehicles(p_vehicle_types text[])
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'courier') THEN
    RAISE EXCEPTION 'not_a_courier';
  END IF;

  INSERT INTO courier_status (courier_id, vehicle_types, membership_expires_at)
  VALUES (auth.uid(), p_vehicle_types, now() + interval '30 days')
  ON CONFLICT (courier_id) DO UPDATE
    SET vehicle_types = EXCLUDED.vehicle_types,
        membership_expires_at = GREATEST(courier_status.membership_expires_at, now()) + interval '30 days',
        updated_at = now();
END;
$$;

-- Çevrimiçi / çevrimdışı + konum + push token
CREATE OR REPLACE FUNCTION set_courier_online(
  p_online boolean,
  p_lat double precision DEFAULT NULL,
  p_lng double precision DEFAULT NULL,
  p_push_token text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  s courier_status;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;

  SELECT * INTO s FROM courier_status WHERE courier_id = auth.uid();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'no_membership');
  END IF;
  IF p_online AND (s.membership_expires_at IS NULL OR s.membership_expires_at < now()) THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'membership_expired');
  END IF;

  UPDATE courier_status SET
    is_online = p_online,
    latitude = COALESCE(p_lat, latitude),
    longitude = COALESCE(p_lng, longitude),
    location_updated_at = CASE WHEN p_lat IS NOT NULL THEN now() ELSE location_updated_at END,
    push_token = COALESCE(p_push_token, push_token),
    updated_at = now()
  WHERE courier_id = auth.uid();

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION update_courier_location(p_lat double precision, p_lng double precision)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE courier_status
     SET latitude = p_lat, longitude = p_lng, location_updated_at = now(), updated_at = now()
   WHERE courier_id = auth.uid();
END;
$$;

-- ---------------------------------------------------------------------------
-- Talep eden RPC'leri
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION create_courier_request(
  p_courier_type text,
  p_pickup_address text,
  p_pickup_lat double precision,
  p_pickup_lng double precision,
  p_dropoff_address text,
  p_dropoff_lat double precision DEFAULT NULL,
  p_dropoff_lng double precision DEFAULT NULL,
  p_scheduled_for timestamptz DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  new_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF p_courier_type NOT IN ('walking', 'bicycle', 'motorcycle', 'car', 'van', 'truck') THEN
    RAISE EXCEPTION 'invalid_courier_type';
  END IF;

  -- Aynı kişinin aynı anda tek bir aktif araması olsun
  UPDATE courier_requests SET status = 'cancelled'
   WHERE requester_id = auth.uid() AND status = 'searching';

  INSERT INTO courier_requests (
    requester_id, courier_type, pickup_address, pickup_lat, pickup_lng,
    dropoff_address, dropoff_lat, dropoff_lng, scheduled_for
  ) VALUES (
    auth.uid(), p_courier_type, p_pickup_address, p_pickup_lat, p_pickup_lng,
    p_dropoff_address, p_dropoff_lat, p_dropoff_lng, p_scheduled_for
  ) RETURNING id INTO new_id;

  RETURN new_id;
END;
$$;

CREATE OR REPLACE FUNCTION cancel_courier_request(p_request_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE courier_requests SET status = 'cancelled'
   WHERE id = p_request_id AND requester_id = auth.uid()
     AND status IN ('searching', 'accepted');
  UPDATE request_offers SET status = 'cancelled', responded_at = now()
   WHERE request_id = p_request_id AND status = 'pending'
     AND EXISTS (SELECT 1 FROM courier_requests r WHERE r.id = p_request_id AND r.requester_id = auth.uid());
END;
$$;

-- Talep eden telefonda kuryeyle anlaştı / anlaşamadı.
-- Anlaşamazsa o kurye bu talepten çıkarılır ve arama kaldığı yerden devam eder.
CREATE OR REPLACE FUNCTION set_request_agreement(p_request_id uuid, p_agreed boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  r courier_requests;
BEGIN
  SELECT * INTO r FROM courier_requests
   WHERE id = p_request_id AND requester_id = auth.uid() FOR UPDATE;
  IF NOT FOUND OR r.status <> 'accepted' THEN RETURN; END IF;

  IF p_agreed THEN
    UPDATE courier_requests SET status = 'agreed' WHERE id = r.id;
  ELSE
    UPDATE request_offers SET status = 'declined'
     WHERE request_id = r.id AND courier_id = r.accepted_courier_id AND status = 'accepted';
    UPDATE courier_requests
       SET status = 'searching', accepted_courier_id = NULL, accepted_at = NULL,
           search_deadline = now() + interval '15 minutes'
     WHERE id = r.id;
  END IF;
END;
$$;

-- Kabul eden kuryenin bilgisi (talep eden için)
CREATE OR REPLACE FUNCTION get_request_courier(p_request_id uuid)
RETURNS jsonb
LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('full_name', p.full_name, 'phone', p.phone)
    FROM courier_requests r
    JOIN profiles p ON p.id = r.accepted_courier_id
   WHERE r.id = p_request_id AND r.requester_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- ÇEKİRDEK: sıradaki en yakın kuryeye 10 saniyelik teklif aç
-- İdempotent: aktif ve süresi dolmamış bir teklif varsa onu döndürür.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION dispatch_next(p_request_id uuid)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  r courier_requests;
  o request_offers;
  next_courier uuid;
  next_distance double precision;
  next_position integer;
  attempt integer := 0;
BEGIN
  SELECT * INTO r FROM courier_requests WHERE id = p_request_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'request_not_found'; END IF;

  -- Yetki: talep sahibi, bu talepte teklif almış bir kurye veya service role
  IF COALESCE(auth.role(), '') <> 'service_role'
     AND auth.uid() IS DISTINCT FROM r.requester_id
     AND NOT EXISTS (SELECT 1 FROM request_offers x WHERE x.request_id = r.id AND x.courier_id = auth.uid()) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  IF r.status <> 'searching' THEN
    RETURN jsonb_build_object('status', r.status, 'offer', NULL);
  END IF;

  -- Aktif teklif var mı?
  SELECT * INTO o FROM request_offers
   WHERE request_id = r.id AND status = 'pending'
   ORDER BY sent_at DESC LIMIT 1;
  IF FOUND THEN
    IF o.expires_at > now() THEN
      RETURN jsonb_build_object('status', r.status, 'offer', to_jsonb(o));
    END IF;
    -- 10 saniye doldu, cevap yok → hakkını kaybetti
    UPDATE request_offers SET status = 'timeout', responded_at = now() WHERE id = o.id;
  END IF;

  IF now() > r.search_deadline THEN
    UPDATE courier_requests SET status = 'no_courier' WHERE id = r.id;
    RETURN jsonb_build_object('status', 'no_courier', 'offer', NULL);
  END IF;

  LOOP
    attempt := attempt + 1;

    SELECT cs.courier_id,
           fb_distance_km(r.pickup_lat, r.pickup_lng, cs.latitude, cs.longitude)
      INTO next_courier, next_distance
      FROM courier_status cs
     WHERE cs.is_online
       AND r.courier_type = ANY (cs.vehicle_types)
       AND cs.membership_expires_at > now()
       AND cs.latitude IS NOT NULL
       AND cs.location_updated_at > now() - interval '10 minutes'
       AND cs.courier_id <> r.requester_id
       -- bu turda zaten sorulmuş veya bu talebi reddetmiş kuryeler hariç
       AND NOT EXISTS (
         SELECT 1 FROM request_offers x
          WHERE x.request_id = r.id AND x.courier_id = cs.courier_id
            AND (x.round = r.round OR x.status = 'declined'))
       -- şu anda başka bir talebin 10 saniyesinde olan kuryeler hariç
       AND NOT EXISTS (
         SELECT 1 FROM request_offers y
          WHERE y.courier_id = cs.courier_id AND y.status = 'pending' AND y.expires_at > now())
     ORDER BY 2 ASC
     LIMIT 1;

    EXIT WHEN next_courier IS NOT NULL OR attempt >= 2;

    -- Liste bitti: bu turda cevap vermeyen kurye(ler) varsa yeni tur başlat
    IF EXISTS (SELECT 1 FROM request_offers WHERE request_id = r.id AND round = r.round) THEN
      UPDATE courier_requests SET round = round + 1 WHERE id = r.id RETURNING * INTO r;
    ELSE
      EXIT;
    END IF;
  END LOOP;

  IF next_courier IS NULL THEN
    -- Şu an müsait kurye yok; istemci birkaç saniye sonra tekrar dener
    RETURN jsonb_build_object('status', r.status, 'offer', NULL);
  END IF;

  SELECT COALESCE(MAX(position), 0) + 1 INTO next_position
    FROM request_offers WHERE request_id = r.id;

  INSERT INTO request_offers (request_id, courier_id, round, position, distance_km, expires_at)
  VALUES (r.id, next_courier, r.round, next_position, next_distance, now() + interval '10 seconds')
  RETURNING * INTO o;

  RETURN jsonb_build_object('status', r.status, 'offer', to_jsonb(o));
END;
$$;

-- ---------------------------------------------------------------------------
-- Kurye cevabı: kabul / vazgeç
-- Kabul edilirse talep edenin adı ve telefonu döner → uygulama otomatik arar.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION respond_offer(p_offer_id uuid, p_accept boolean)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  req_id uuid;
  r courier_requests;
  o request_offers;
  requester profiles;
BEGIN
  SELECT request_id INTO req_id FROM request_offers WHERE id = p_offer_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'offer_not_found'; END IF;

  -- Kilit sırası dispatch_next ile aynı: önce talep, sonra teklif
  SELECT * INTO r FROM courier_requests WHERE id = req_id FOR UPDATE;
  SELECT * INTO o FROM request_offers WHERE id = p_offer_id FOR UPDATE;

  IF o.courier_id <> auth.uid() THEN RAISE EXCEPTION 'forbidden'; END IF;

  -- 10 sn + ağ gecikmesi için 3 sn tolerans
  IF o.status <> 'pending' OR o.expires_at + interval '3 seconds' < now() THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'expired');
  END IF;

  IF r.status <> 'searching' THEN
    UPDATE request_offers SET status = 'cancelled', responded_at = now() WHERE id = o.id;
    RETURN jsonb_build_object('ok', false, 'reason', 'request_closed');
  END IF;

  IF NOT p_accept THEN
    UPDATE request_offers SET status = 'declined', responded_at = now() WHERE id = o.id;
    RETURN jsonb_build_object('ok', true, 'accepted', false);
  END IF;

  UPDATE request_offers SET status = 'accepted', responded_at = now() WHERE id = o.id;
  UPDATE courier_requests
     SET status = 'accepted', accepted_courier_id = auth.uid(), accepted_at = now()
   WHERE id = r.id;

  SELECT * INTO requester FROM profiles WHERE id = r.requester_id;

  RETURN jsonb_build_object(
    'ok', true,
    'accepted', true,
    'requester_name', requester.full_name,
    'requester_phone', requester.phone,
    'pickup_address', r.pickup_address,
    'dropoff_address', r.dropoff_address
  );
END;
$$;

-- İç kullanım fonksiyonlarını herkese açık bırakma
REVOKE ALL ON FUNCTION fb_distance_km(double precision, double precision, double precision, double precision) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fb_distance_km(double precision, double precision, double precision, double precision) TO authenticated, service_role;
