/*
  # Ödemeler (PayTR), VIP talepleri, yatırım talepleri, yatırım turları, ayarlar

  - app_settings        : uygulama ayarları (herkes okur, yalnız service role / admin yazar)
  - investment_rounds   : Fırsatlar ekranındaki turlar (herkes okur, admin yazar)
  - payments            : her ödeme denemesi (kullanıcı kendi kaydını okur, yazmaz)
  - vip_requests        : VIP binek / minibüs talepleri
  - investment_requests : yatırım / iletişim talepleri
  - register_courier_vehicles : ödeme AÇIKSA üyelik uzatmaz; KAPALIYSA deneme süresi verir
  - fb_apply_payment    : ödeme onaylanınca etkiyi uygular (yalnız service role)
*/

-- ---------------------------------------------------------------------------
-- Ayarlar
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Settings readable by all" ON app_settings;
CREATE POLICY "Settings readable by all" ON app_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage settings" ON app_settings;
CREATE POLICY "Admins manage settings" ON app_settings FOR ALL TO authenticated
  USING (fb_is_admin()) WITH CHECK (fb_is_admin());

INSERT INTO app_settings (key, value) VALUES
  ('payments_enabled', 'false'::jsonb),   -- PayTR anahtarları girilince true yapılır
  ('trial_days',       '30'::jsonb),      -- ödeme kapalıyken verilen deneme süresi
  ('membership_days',  '30'::jsonb),
  ('package_prices',   '{"light":3,"standard":5,"vip":10}'::jsonb),
  ('vip_deposit',      '20'::jsonb),
  ('currency',         '"USD"'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Yatırım turları
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS investment_rounds (
  id text PRIMARY KEY,
  title text NOT NULL,
  subtitle text,
  description text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'completed')),
  badge text,
  image_url text,
  target_valuation text,
  min_investment text,
  funded_percent integer CHECK (funded_percent BETWEEN 0 AND 100),
  closes_in_days integer,
  investor_count integer,
  highlight text,
  perks text[] NOT NULL DEFAULT '{}',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE investment_rounds ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Rounds readable by all" ON investment_rounds;
CREATE POLICY "Rounds readable by all" ON investment_rounds FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage rounds" ON investment_rounds;
CREATE POLICY "Admins manage rounds" ON investment_rounds FOR ALL TO authenticated
  USING (fb_is_admin()) WITH CHECK (fb_is_admin());

INSERT INTO investment_rounds (id, title, subtitle, description, status, badge, investor_count, highlight, sort_order) VALUES
 ('to-you', 'WillToYou', 'Ekosistem Büyüme Fırsatı',
  'FastBird ekosisteminin yeni uygulaması WillToYou için hisse satışı fırsatı. FastBird kullanıcılarına ve kuryelerine özel erken yatırım ortaklığı.',
  'open', 'Hisse Satışı Aktif', NULL, NULL, 1),
 ('acil-destek', 'Acil Destek', 'Fonlama Tamamlandı', 'Acil Destek hisse turu başarıyla tamamlandı.',
  'completed', NULL, 204, 'Dünya çapında 204 yatırımcı hisselerini satın aldı!', 2)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Ödemeler
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_oid text NOT NULL UNIQUE,                 -- PayTR sipariş no (yalnız harf/rakam)
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('courier_membership', 'vip_deposit')),
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed')),
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  fail_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);
CREATE INDEX IF NOT EXISTS payments_user_idx ON payments(user_id, created_at DESC);
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own payments" ON payments;
CREATE POLICY "Users read own payments" ON payments FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR fb_is_admin());

-- ---------------------------------------------------------------------------
-- VIP talepleri
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vip_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  segment text NOT NULL CHECK (segment IN ('car', 'minibus')),
  vehicle_count integer NOT NULL DEFAULT 1 CHECK (vehicle_count BETWEEN 1 AND 50),
  pickup text NOT NULL,
  dropoff text NOT NULL,
  scheduled_text text,                                -- "şimdi" veya kullanıcının yazdığı tarih/saat
  protocols text[] NOT NULL DEFAULT '{}',
  deposit_amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'awaiting_payment'
    CHECK (status IN ('awaiting_payment', 'paid', 'in_progress', 'completed', 'cancelled')),
  payment_id uuid REFERENCES payments(id),
  rating integer CHECK (rating BETWEEN 1 AND 5),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE vip_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own vip requests" ON vip_requests;
CREATE POLICY "Users read own vip requests" ON vip_requests FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR fb_is_admin());
DROP POLICY IF EXISTS "Admins update vip requests" ON vip_requests;
CREATE POLICY "Admins update vip requests" ON vip_requests FOR UPDATE TO authenticated
  USING (fb_is_admin()) WITH CHECK (fb_is_admin());

-- ---------------------------------------------------------------------------
-- Yatırım / iletişim talepleri
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS investment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  round_id text REFERENCES investment_rounds(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  requested_amount text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE investment_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own investment requests" ON investment_requests;
CREATE POLICY "Users read own investment requests" ON investment_requests FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR fb_is_admin());
DROP POLICY IF EXISTS "Admins update investment requests" ON investment_requests;
CREATE POLICY "Admins update investment requests" ON investment_requests FOR UPDATE TO authenticated
  USING (fb_is_admin()) WITH CHECK (fb_is_admin());

-- ---------------------------------------------------------------------------
-- Yardımcılar
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fb_setting(p_key text) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT value FROM app_settings WHERE key = p_key
$$;

-- Araç türü -> paket
CREATE OR REPLACE FUNCTION fb_vehicle_package(p_type text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE p_type
    WHEN 'walking' THEN 'light' WHEN 'bicycle' THEN 'light'
    WHEN 'motorcycle' THEN 'standard' WHEN 'car' THEN 'standard' WHEN 'van' THEN 'standard'
    WHEN 'truck' THEN 'vip' WHEN 'tir' THEN 'vip' WHEN 'aircraft' THEN 'vip'
    ELSE NULL END
$$;

-- Seçilen araçlar için aylık ücret (en yüksek paket) — sunucuda hesaplanır, istemciye güvenilmez
CREATE OR REPLACE FUNCTION fb_membership_price(p_types text[]) RETURNS numeric
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  t text; pk text; best numeric := 0; price numeric; prices jsonb := fb_setting('package_prices');
BEGIN
  IF p_types IS NULL OR array_length(p_types, 1) IS NULL THEN RAISE EXCEPTION 'no_vehicle'; END IF;
  FOREACH t IN ARRAY p_types LOOP
    pk := fb_vehicle_package(t);
    IF pk IS NULL THEN RAISE EXCEPTION 'invalid_vehicle'; END IF;
    price := (prices ->> pk)::numeric;
    IF price > best THEN best := price; END IF;
  END LOOP;
  RETURN best;
END;
$$;

-- ---------------------------------------------------------------------------
-- Kurye üyeliği: ödeme KAPALIYSA deneme süresi, AÇIKSA yalnız araç türleri
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION register_courier_vehicles(p_vehicle_types text[])
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  pay_on boolean := COALESCE((fb_setting('payments_enabled'))::text::boolean, false);
  days integer := COALESCE((fb_setting('trial_days'))::text::integer, 30);
  t text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'courier') THEN
    RAISE EXCEPTION 'not_a_courier';
  END IF;
  IF p_vehicle_types IS NULL OR array_length(p_vehicle_types, 1) IS NULL THEN RAISE EXCEPTION 'no_vehicle'; END IF;
  FOREACH t IN ARRAY p_vehicle_types LOOP
    IF fb_vehicle_package(t) IS NULL THEN RAISE EXCEPTION 'invalid_vehicle'; END IF;
  END LOOP;

  IF pay_on THEN
    -- Ödeme açıkken üyelik yalnızca ödeme onayıyla (fb_apply_payment) uzar.
    RAISE EXCEPTION 'payment_required';
  END IF;

  INSERT INTO courier_status (courier_id, vehicle_types, membership_expires_at)
  VALUES (auth.uid(), p_vehicle_types, now() + make_interval(days => days))
  ON CONFLICT (courier_id) DO UPDATE
    SET vehicle_types = EXCLUDED.vehicle_types,
        membership_expires_at = GREATEST(courier_status.membership_expires_at, now()) + make_interval(days => days),
        updated_at = now();
END;
$$;

-- ---------------------------------------------------------------------------
-- Ödeme başlatma kaydı (Edge Function service role ile çağırır)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION fb_create_payment(p_user uuid, p_kind text, p_meta jsonb)
RETURNS payments
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  amt numeric; cur text := COALESCE(fb_setting('currency') #>> '{}', 'USD'); p payments; oid text;
  types text[]; v vip_requests;
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'forbidden'; END IF;

  IF p_kind = 'courier_membership' THEN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_user AND user_type = 'courier') THEN
      RAISE EXCEPTION 'not_a_courier';
    END IF;
    SELECT array_agg(x) INTO types FROM jsonb_array_elements_text(p_meta -> 'vehicles') x;
    amt := fb_membership_price(types);
    p_meta := jsonb_build_object('vehicles', to_jsonb(types));
  ELSIF p_kind = 'vip_deposit' THEN
    SELECT * INTO v FROM vip_requests WHERE id = (p_meta ->> 'vip_request_id')::uuid AND user_id = p_user;
    IF NOT FOUND THEN RAISE EXCEPTION 'request_not_found'; END IF;
    IF v.status <> 'awaiting_payment' THEN RAISE EXCEPTION 'already_paid'; END IF;
    amt := v.deposit_amount;
    p_meta := jsonb_build_object('vip_request_id', v.id);
  ELSE
    RAISE EXCEPTION 'invalid_kind';
  END IF;

  oid := 'FB' || replace(gen_random_uuid()::text, '-', '');
  INSERT INTO payments (merchant_oid, user_id, kind, amount, currency, meta)
  VALUES (oid, p_user, p_kind, amt, cur, p_meta) RETURNING * INTO p;
  RETURN p;
END;
$$;

-- Ödeme sonucu (PayTR bildirim URL'si → Edge Function → burası). Idempotent.
CREATE OR REPLACE FUNCTION fb_apply_payment(p_oid text, p_success boolean, p_reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  p payments; types text[]; days integer := COALESCE((fb_setting('membership_days'))::text::integer, 30);
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'forbidden'; END IF;
  SELECT * INTO p FROM payments WHERE merchant_oid = p_oid FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'payment_not_found'; END IF;
  IF p.status <> 'pending' THEN RETURN; END IF;

  IF NOT p_success THEN
    UPDATE payments SET status = 'failed', fail_reason = p_reason WHERE id = p.id;
    RETURN;
  END IF;

  UPDATE payments SET status = 'paid', paid_at = now() WHERE id = p.id;

  IF p.kind = 'courier_membership' THEN
    SELECT array_agg(x) INTO types FROM jsonb_array_elements_text(p.meta -> 'vehicles') x;
    INSERT INTO courier_status (courier_id, vehicle_types, membership_expires_at)
    VALUES (p.user_id, types, now() + make_interval(days => days))
    ON CONFLICT (courier_id) DO UPDATE
      SET vehicle_types = EXCLUDED.vehicle_types,
          membership_expires_at = GREATEST(courier_status.membership_expires_at, now()) + make_interval(days => days),
          updated_at = now();
  ELSIF p.kind = 'vip_deposit' THEN
    UPDATE vip_requests SET status = 'paid', payment_id = p.id
    WHERE id = (p.meta ->> 'vip_request_id')::uuid;
  END IF;
END;
$$;

-- ---------------------------------------------------------------------------
-- Kullanıcı RPC'leri
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION create_vip_request(
  p_segment text, p_vehicle_count integer, p_pickup text, p_dropoff text,
  p_scheduled_text text, p_protocols text[]
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF p_segment NOT IN ('car', 'minibus') THEN RAISE EXCEPTION 'invalid_segment'; END IF;
  IF length(btrim(COALESCE(p_pickup, ''))) < 3 OR length(btrim(COALESCE(p_dropoff, ''))) < 3 THEN
    RAISE EXCEPTION 'invalid_route';
  END IF;
  INSERT INTO vip_requests (user_id, segment, vehicle_count, pickup, dropoff, scheduled_text, protocols, deposit_amount)
  VALUES (auth.uid(), p_segment, GREATEST(1, LEAST(COALESCE(p_vehicle_count, 1), 50)),
          left(btrim(p_pickup), 300), left(btrim(p_dropoff), 300), left(p_scheduled_text, 100),
          COALESCE(p_protocols, '{}'), COALESCE((fb_setting('vip_deposit'))::text::numeric, 20))
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

CREATE OR REPLACE FUNCTION rate_vip_request(p_id uuid, p_rating integer)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  UPDATE vip_requests SET rating = p_rating WHERE id = p_id AND user_id = auth.uid();
END;
$$;

CREATE OR REPLACE FUNCTION create_investment_request(
  p_round_id text, p_name text, p_email text, p_phone text, p_amount text, p_message text
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE new_id uuid; recent integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  IF length(btrim(COALESCE(p_name, ''))) < 2 OR p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
     OR length(btrim(COALESCE(p_phone, ''))) < 7 OR length(btrim(COALESCE(p_message, ''))) < 3 THEN
    RAISE EXCEPTION 'invalid_input';
  END IF;
  SELECT count(*) INTO recent FROM investment_requests
   WHERE user_id = auth.uid() AND created_at > now() - interval '1 hour';
  IF recent >= 5 THEN RAISE EXCEPTION 'rate_limited'; END IF;
  INSERT INTO investment_requests (user_id, round_id, name, email, phone, requested_amount, message)
  VALUES (auth.uid(), (SELECT id FROM investment_rounds WHERE id = p_round_id),
          left(btrim(p_name), 120), left(btrim(p_email), 200), left(btrim(p_phone), 40),
          left(p_amount, 40), left(btrim(p_message), 2000))
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

-- ---------------------------------------------------------------------------
-- Yetkiler
-- ---------------------------------------------------------------------------
GRANT SELECT ON app_settings, investment_rounds TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON app_settings, investment_rounds TO authenticated;   -- RLS: yalnız admin
GRANT SELECT ON payments, vip_requests, investment_requests TO authenticated;
GRANT UPDATE ON vip_requests, investment_requests TO authenticated;                 -- RLS: yalnız admin
GRANT ALL ON app_settings, investment_rounds, payments, vip_requests, investment_requests TO service_role;

REVOKE ALL ON FUNCTION fb_create_payment(uuid, text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION fb_apply_payment(text, boolean, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION fb_create_payment(uuid, text, jsonb), fb_apply_payment(text, boolean, text) TO service_role;
GRANT EXECUTE ON FUNCTION fb_setting(text), fb_vehicle_package(text), fb_membership_price(text[]) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION create_vip_request(text, integer, text, text, text, text[]),
                          rate_vip_request(uuid, integer),
                          create_investment_request(text, text, text, text, text, text) TO authenticated;
