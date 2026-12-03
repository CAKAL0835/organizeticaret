-- ===== migrations/20251113125732_create_campaigns_table.sql =====
/*
  # Create Campaigns Table

  1. New Tables
    - `campaigns`
      - `id` (uuid, primary key)
      - `title` (text) - Kampanya başlığı
      - `description` (text) - Kampanya açıklaması
      - `is_active` (boolean) - Kampanya aktif mi
      - `show_banner` (boolean) - Banner gösterilsin mi
      - `start_date` (timestamptz) - Başlangıç tarihi
      - `end_date` (timestamptz) - Bitiş tarihi
      - `referral_message` (text) - Referans paylaşım mesajı
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `campaigns` table
    - Add policy for authenticated users to read campaigns
    - Add policy for admins to manage campaigns (for now, all authenticated users can manage)
*/

CREATE TABLE IF NOT EXISTS campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '🎉 Özel Kampanya!',
  description text NOT NULL DEFAULT '30 Eylül 2025''e kadar! Her 20 referans = 1 ay ücretsiz',
  is_active boolean DEFAULT true,
  show_banner boolean DEFAULT true,
  start_date timestamptz DEFAULT now(),
  end_date timestamptz DEFAULT now() + interval '6 months',
  referral_message text DEFAULT 'Bu uygulama sana çok işine yarayacak ve işini yapıp para kazanmana destek olacak bir uygulama. Kutlama ve bayram hissi veren bir tasarımla seni karşılıyor. İncelemeni tavsiye ederim.',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read active campaigns
CREATE POLICY "Anyone can view active campaigns"
  ON campaigns FOR SELECT
  USING (true);

-- Allow authenticated users to manage campaigns (in production, restrict to admins only)
CREATE POLICY "Authenticated users can insert campaigns"
  ON campaigns FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update campaigns"
  ON campaigns FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete campaigns"
  ON campaigns FOR DELETE
  TO authenticated
  USING (true);

-- Insert default campaign
INSERT INTO campaigns (title, description, is_active, show_banner, start_date, end_date, referral_message)
VALUES (
  '🎉 Özel Kampanya!',
  '30 Eylül 2025''e kadar! Her 20 referans = 1 ay ücretsiz',
  true,
  true,
  now(),
  '2025-09-30',
  'Bu uygulama sana çok işine yarayacak ve işini yapıp para kazanmana destek olacak bir uygulama. Kutlama ve bayram hissi veren bir tasarımla seni karşılıyor. İncelemeni tavsiye ederim.'
)
ON CONFLICT DO NOTHING;
-- ===== migrations/20251113131217_create_slides_table.sql =====
/*
  # Create Slides Table

  1. New Tables
    - `slides`
      - `id` (uuid, primary key)
      - `title` (text) - Slayt başlığı
      - `content` (text) - Slayt içeriği
      - `image_url` (text) - Resim URL'si
      - `link_url` (text) - Link URL'si
      - `user_type` (text) - Kullanıcı tipi (courier veya business)
      - `is_active` (boolean) - Slayt aktif mi
      - `display_order` (integer) - Gösterim sırası
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `slides` table
    - Add policy for anyone to read active slides
    - Add policy for authenticated users to manage slides
*/

CREATE TABLE IF NOT EXISTS slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  link_url text DEFAULT '',
  user_type text NOT NULL DEFAULT 'business',
  is_active boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE slides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active slides"
  ON slides FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert slides"
  ON slides FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update slides"
  ON slides FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete slides"
  ON slides FOR DELETE
  TO authenticated
  USING (true);

INSERT INTO slides (title, content, image_url, link_url, user_type, is_active, display_order)
VALUES 
  ('Kurye Kampanyası', 'Yeni kuryeler için özel indirim!', 'https://images.pexels.com/photos/4393021/pexels-photo-4393021.jpeg', 'https://fastbird.com/courier-promo', 'courier', true, 1),
  ('İşletme Avantajları', 'İşletmeniz için hızlı teslimat çözümleri', 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg', 'https://fastbird.com/business-solutions', 'business', true, 2)
ON CONFLICT DO NOTHING;
-- ===== migrations/20251113132217_update_campaigns_rls_policies.sql =====
/*
  # Update Campaigns RLS Policies

  1. Changes
    - Drop existing restrictive RLS policies
    - Add more permissive policies that allow anonymous updates
    - This is needed for admin panel to work without authentication

  2. Security Note
    - In production, you should implement proper authentication
    - For now, allowing anon role to manage campaigns for demo purposes
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can insert campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can update campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can delete campaigns" ON campaigns;

-- Create new permissive policies for anon role
CREATE POLICY "Anyone can insert campaigns"
  ON campaigns FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update campaigns"
  ON campaigns FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete campaigns"
  ON campaigns FOR DELETE
  TO anon
  USING (true);

-- Also keep policies for authenticated users
CREATE POLICY "Authenticated users can insert campaigns"
  ON campaigns FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update campaigns"
  ON campaigns FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete campaigns"
  ON campaigns FOR DELETE
  TO authenticated
  USING (true);
-- ===== migrations/20251113132252_update_slides_rls_policies.sql =====
/*
  # Update Slides RLS Policies

  1. Changes
    - Drop existing restrictive RLS policies
    - Add more permissive policies that allow anonymous updates
    - This is needed for admin panel to work without authentication

  2. Security Note
    - In production, you should implement proper authentication
    - For now, allowing anon role to manage slides for demo purposes
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can insert slides" ON slides;
DROP POLICY IF EXISTS "Authenticated users can update slides" ON slides;
DROP POLICY IF EXISTS "Authenticated users can delete slides" ON slides;

-- Create new permissive policies for anon role
CREATE POLICY "Anyone can insert slides"
  ON slides FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update slides"
  ON slides FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete slides"
  ON slides FOR DELETE
  TO anon
  USING (true);

-- Also keep policies for authenticated users
CREATE POLICY "Authenticated users can insert slides"
  ON slides FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update slides"
  ON slides FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete slides"
  ON slides FOR DELETE
  TO authenticated
  USING (true);
-- ===== migrations/20251211151024_create_profiles_table.sql =====
/*
  # Create Profiles Table

  ## Overview
  Creates the profiles table to store user information for both business users and couriers.
  This table is linked to Supabase Auth users via the id field.

  ## New Tables
  
  ### `profiles`
  - `id` (uuid, primary key) - References auth.users(id)
  - `email` (text, not null) - User's email address
  - `full_name` (text, not null) - User's full name
  - `phone` (text, not null) - User's phone number
  - `user_type` (text, not null) - User type: 'business' or 'courier'
  - `city` (text) - User's city
  - `district` (text) - User's district
  - `neighborhood` (text) - User's neighborhood
  - `address_type` (text) - Type of address (e.g., 'home', 'work')
  - `is_vip` (boolean, default false) - VIP status for business users
  - `is_approved` (boolean, default false) - Approval status for couriers
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Record update timestamp

  ## Security
  - Enable RLS on `profiles` table
  - Add policy for users to read their own profile
  - Add policy for users to update their own profile
  - Add policy for admins to read all profiles
  - Add policy for authenticated users to insert their own profile during registration
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  user_type text NOT NULL CHECK (user_type IN ('business', 'courier')),
  city text,
  district text,
  neighborhood text,
  address_type text,
  is_vip boolean DEFAULT false,
  is_approved boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Users can insert their own profile during registration
CREATE POLICY "Users can insert own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

-- Create index on user_type for filtering
CREATE INDEX IF NOT EXISTS idx_profiles_user_type ON profiles(user_type);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
-- ===== migrations/20251211185823_add_admin_user_type.sql =====
/*
  # Add Admin User Type to Profiles

  ## Overview
  Extends the user_type field in the profiles table to include 'admin' as a valid option.
  This allows administrators to be properly identified in the system.

  ## Changes
  1. Modifications
    - Update CHECK constraint on `user_type` to allow 'admin' value
    - Previous values: 'business', 'courier'
    - New values: 'business', 'courier', 'admin'

  ## Security
  - No RLS policy changes needed
  - Existing policies remain unchanged
*/

-- Drop the existing CHECK constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_user_type_check;

-- Add new CHECK constraint with 'admin' included
ALTER TABLE profiles ADD CONSTRAINT profiles_user_type_check 
  CHECK (user_type IN ('business', 'courier', 'admin'));
-- ===== migrations/20260105145010_add_admin_read_profile_policy.sql =====
/*
  # Add Admin Profile Read Policy

  ## Overview
  Adds a Row Level Security policy to allow admin users to read all profiles
  for administrative purposes.

  ## Changes
  - New RLS policy: Admins can read all profiles from the profiles table
  - This allows admin panel to display user lists and manage users
  - Non-admin users still can only read their own profiles

  ## Security
  - Uses CHECK constraint to verify user_type is 'admin'
  - Policy is scoped to authenticated users only
  - Maintains data privacy for non-admin access
*/

-- Check if policy already exists to avoid duplicate
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'profiles' AND policyname = 'Admins can read all profiles'
  ) THEN
    CREATE POLICY "Admins can read all profiles"
      ON profiles
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM profiles 
          WHERE id = auth.uid() AND user_type = 'admin'
        )
      );
  END IF;
END $$;
-- ===== migrations/20261130120000_courier_dispatch.sql =====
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

-- ===== migrations/20261130140000_ui_support.sql =====
/*
  # Yeni arayüz için destek

  1. Yeni kurye türleri: Tır ('tir') ve Helikopter & Uçak ('aircraft')
  2. count_online_couriers : ana sayfadaki "Şu an X kurye görevde" sayısı (gerçek veri)
  3. get_offer_details     : kuryenin teklif ekranında esnaf/kişi adı ve teslimat mesafesi
*/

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
  IF p_courier_type NOT IN ('walking', 'bicycle', 'motorcycle', 'car', 'van', 'truck', 'tir', 'aircraft') THEN
    RAISE EXCEPTION 'invalid_courier_type';
  END IF;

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

-- Çevrimiçi ve üyeliği geçerli kurye sayısı (isteğe bağlı: türe ve yarıçapa göre)
CREATE OR REPLACE FUNCTION count_online_couriers(
  p_courier_type text DEFAULT NULL,
  p_lat double precision DEFAULT NULL,
  p_lng double precision DEFAULT NULL,
  p_radius_km double precision DEFAULT 15
)
RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*)::int
    FROM courier_status cs
   WHERE cs.is_online
     AND cs.membership_expires_at > now()
     AND cs.location_updated_at > now() - interval '10 minutes'
     AND (p_courier_type IS NULL OR p_courier_type = ANY (cs.vehicle_types))
     AND (p_lat IS NULL OR p_lng IS NULL OR cs.latitude IS NULL
          OR fb_distance_km(p_lat, p_lng, cs.latitude, cs.longitude) <= p_radius_km);
$$;

-- Kurye teklif ekranı: talep edenin adı (esnaf adı) + teslimat mesafesi.
-- Telefon numarası burada YOK; yalnızca kabul edince respond_offer ile verilir.
CREATE OR REPLACE FUNCTION get_offer_details(p_offer_id uuid)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'requester_name', p.full_name,
    'trip_km', CASE WHEN r.dropoff_lat IS NOT NULL
                    THEN fb_distance_km(r.pickup_lat, r.pickup_lng, r.dropoff_lat, r.dropoff_lng) END
  )
    FROM request_offers o
    JOIN courier_requests r ON r.id = o.request_id
    JOIN profiles p ON p.id = r.requester_id
   WHERE o.id = p_offer_id AND o.courier_id = auth.uid();
$$;

-- ===== migrations/20261201100000_admin_security.sql =====
/*
  # Admin güvenliği

  1. fb_is_admin(): "bu kullanıcı admin mi?" kontrolü (RLS'i atlar → politika döngüsü olmaz)
  2. "Admins can read all profiles" politikası döngüsüz hale getirildi
     (eski hali profiles tablosu içinden yine profiles'a bakıyordu → sonsuz özyineleme)
  3. Kullanıcılar kendi profillerinde hesap türünü (user_type), VIP ve onay alanlarını
     değiştiremez; kimse kendini "admin" yapamaz. Bu alanlar yalnızca service role
     (sunucu / Supabase paneli) tarafından değiştirilebilir.
  4. Kampanya ve slaytlara yazma (ekle/güncelle/sil) yalnızca adminlere açık.
     Önceden anonim dahil herkes yazabiliyordu. Okuma herkese açık kalır.
*/

-- 1) Admin kontrolü ---------------------------------------------------------
CREATE OR REPLACE FUNCTION fb_is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'admin');
$$;

REVOKE ALL ON FUNCTION fb_is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION fb_is_admin() TO authenticated, service_role;

-- 2) Döngüsüz admin okuma politikası ---------------------------------------
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT TO authenticated
  USING (fb_is_admin());

-- 3) Rol / yetki alanlarını koru -------------------------------------------
CREATE OR REPLACE FUNCTION fb_protect_profile_privileges()
RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  -- Uygulama kullanıcıları (authenticated / anon) için geçerli.
  -- Service role ve veritabanı yöneticisi (SQL editörü) etkilenmez.
  IF COALESCE(auth.role(), '') NOT IN ('authenticated', 'anon') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.user_type NOT IN ('business', 'courier') THEN
      RAISE EXCEPTION 'user_type_not_allowed' USING ERRCODE = '42501';
    END IF;
    NEW.is_vip := false;
    NEW.is_approved := false;
    RETURN NEW;
  END IF;

  -- UPDATE
  IF NEW.user_type IS DISTINCT FROM OLD.user_type
     OR NEW.is_vip IS DISTINCT FROM OLD.is_vip
     OR NEW.is_approved IS DISTINCT FROM OLD.is_approved
     OR NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'privileged_fields_read_only' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_privileges ON profiles;
CREATE TRIGGER protect_profile_privileges
  BEFORE INSERT OR UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION fb_protect_profile_privileges();

-- 4) Kampanya & slayt yazma yalnızca admin ----------------------------------
DROP POLICY IF EXISTS "Anyone can insert campaigns" ON campaigns;
DROP POLICY IF EXISTS "Anyone can update campaigns" ON campaigns;
DROP POLICY IF EXISTS "Anyone can delete campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can insert campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can update campaigns" ON campaigns;
DROP POLICY IF EXISTS "Authenticated users can delete campaigns" ON campaigns;

CREATE POLICY "Admins can insert campaigns" ON campaigns FOR INSERT TO authenticated WITH CHECK (fb_is_admin());
CREATE POLICY "Admins can update campaigns" ON campaigns FOR UPDATE TO authenticated USING (fb_is_admin()) WITH CHECK (fb_is_admin());
CREATE POLICY "Admins can delete campaigns" ON campaigns FOR DELETE TO authenticated USING (fb_is_admin());

DROP POLICY IF EXISTS "Anyone can insert slides" ON slides;
DROP POLICY IF EXISTS "Anyone can update slides" ON slides;
DROP POLICY IF EXISTS "Anyone can delete slides" ON slides;
DROP POLICY IF EXISTS "Authenticated users can insert slides" ON slides;
DROP POLICY IF EXISTS "Authenticated users can update slides" ON slides;
DROP POLICY IF EXISTS "Authenticated users can delete slides" ON slides;

CREATE POLICY "Admins can insert slides" ON slides FOR INSERT TO authenticated WITH CHECK (fb_is_admin());
CREATE POLICY "Admins can update slides" ON slides FOR UPDATE TO authenticated USING (fb_is_admin()) WITH CHECK (fb_is_admin());
CREATE POLICY "Admins can delete slides" ON slides FOR DELETE TO authenticated USING (fb_is_admin());

-- ===== migrations/20261202100000_grants.sql =====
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

-- ===== migrations/20261202110000_profile_address.sql =====
/*
  # Profile sokak ve bina bilgisi

  Kayıt formu sabit adresli işletmeden sokak ve bina no istiyordu ama bu bilgiler
  hiçbir yere kaydedilmiyordu. "Adresimden kurye çağır" bu bilgileri kullanır.

  Uygulama bu sütunlar yokken de çalışır (onlarsız kaydeder); ama bu dosya
  çalıştırılana kadar sokak/bina bilgisi saklanmaz.
*/
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS street text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS building_number text;

-- ===== migrations/20261203100000_payments_vip_invest.sql =====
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

-- ===== migrations/20261203110000_fx_billing.sql =====
/*
  # Ülke bazlı para birimiyle tahsilat

  Fiyatlar USD olarak tanımlıdır (usd_amount). Tahsilat, kullanıcının ülkesinin para biriminde
  (TRY/EUR/GBP, diğerleri USD) güncel Frankfurter kuruyla yapılır.
  payments.amount  = tahsil edilen tutar (currency cinsinden; PayTR bildirimiyle karşılaştırılır)
  payments.usd_amount = USD liste fiyatı, payments.fx_rate = kullanılan kur (1 USD = fx_rate currency)
*/
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS country text;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS usd_amount numeric(10,2);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS fx_rate numeric(18,8);

DROP FUNCTION IF EXISTS fb_create_payment(uuid, text, jsonb);

CREATE OR REPLACE FUNCTION fb_create_payment(
  p_user uuid, p_kind text, p_meta jsonb,
  p_currency text DEFAULT 'USD', p_rate numeric DEFAULT 1
)
RETURNS payments
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  usd numeric; p payments; oid text; types text[]; v vip_requests; charge numeric;
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF p_currency NOT IN ('USD', 'TRY', 'EUR', 'GBP') THEN RAISE EXCEPTION 'invalid_currency'; END IF;
  IF p_rate IS NULL OR p_rate <= 0 OR (p_currency = 'USD' AND p_rate <> 1) THEN RAISE EXCEPTION 'invalid_rate'; END IF;

  IF p_kind = 'courier_membership' THEN
    IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_user AND user_type = 'courier') THEN
      RAISE EXCEPTION 'not_a_courier';
    END IF;
    SELECT array_agg(x) INTO types FROM jsonb_array_elements_text(p_meta -> 'vehicles') x;
    usd := fb_membership_price(types);
    p_meta := jsonb_build_object('vehicles', to_jsonb(types));
  ELSIF p_kind = 'vip_deposit' THEN
    SELECT * INTO v FROM vip_requests WHERE id = (p_meta ->> 'vip_request_id')::uuid AND user_id = p_user;
    IF NOT FOUND THEN RAISE EXCEPTION 'request_not_found'; END IF;
    IF v.status <> 'awaiting_payment' THEN RAISE EXCEPTION 'already_paid'; END IF;
    usd := v.deposit_amount;
    p_meta := jsonb_build_object('vip_request_id', v.id);
  ELSE
    RAISE EXCEPTION 'invalid_kind';
  END IF;

  charge := ceil(usd * p_rate * 100) / 100;     -- kuruş/cent'e yukarı yuvarla
  oid := 'FB' || replace(gen_random_uuid()::text, '-', '');
  INSERT INTO payments (merchant_oid, user_id, kind, amount, currency, usd_amount, fx_rate, meta)
  VALUES (oid, p_user, p_kind, charge, p_currency, usd, p_rate, p_meta) RETURNING * INTO p;
  RETURN p;
END;
$$;

REVOKE ALL ON FUNCTION fb_create_payment(uuid, text, jsonb, text, numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION fb_create_payment(uuid, text, jsonb, text, numeric) TO service_role;

-- ===== migrations/20261203120000_ai_assistant_docs.sql =====
/*
  # Yapay zeka: AI'a Sor + kurye belge analizi

  - app_settings : ai_chat_enabled, ai_doc_analysis_enabled (varsayılan KAPALI), günlük kotalar
  - ai_usage     : kullanıcı başına günlük istek sayacı (ücretsiz model kotasını korur)
  - courier_documents : yüklenen belgeler + yapay zeka sonucu (belgenin kendisi ÖZEL depoda)
  - storage bucket "courier-docs" : özel; yalnızca sahibi ve admin okur

  Yapay zeka belge kararını VERMEZ; yalnızca öneri yazar (ai_ok / ai_flagged). Son karar admin'indir.
*/

INSERT INTO app_settings (key, value) VALUES
  ('ai_chat_enabled',          'true'::jsonb),
  ('ai_doc_analysis_enabled',  'false'::jsonb),   -- gizlilik onayından sonra true yapılır
  ('ai_daily_chat_limit',      '30'::jsonb),
  ('ai_daily_doc_limit',       '12'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Günlük kota
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL DEFAULT current_date,
  kind text NOT NULL CHECK (kind IN ('chat', 'doc')),
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day, kind)
);
ALTER TABLE ai_usage ENABLE ROW LEVEL SECURITY;   -- istemciye hiç politika/yetki verilmez

-- Kotadan 1 hak düşer; hak kalmadıysa false döner. Yalnız service role (Edge Function).
CREATE OR REPLACE FUNCTION fb_ai_consume(p_user uuid, p_kind text, p_limit integer)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c integer;
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' THEN RAISE EXCEPTION 'forbidden'; END IF;
  INSERT INTO ai_usage (user_id, day, kind, count) VALUES (p_user, current_date, p_kind, 1)
  ON CONFLICT (user_id, day, kind) DO UPDATE SET count = ai_usage.count + 1
  RETURNING count INTO c;
  RETURN c <= p_limit;
END;
$$;
REVOKE ALL ON FUNCTION fb_ai_consume(uuid, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION fb_ai_consume(uuid, text, integer) TO service_role;
GRANT ALL ON ai_usage TO service_role;

-- ---------------------------------------------------------------------------
-- Kurye belgeleri
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courier_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_type text NOT NULL CHECK (doc_type IN ('id_card', 'driver_license', 'vehicle_registration', 'vehicle_photo')),
  storage_path text NOT NULL,
  consent_ai boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'uploaded'
    CHECK (status IN ('uploaded', 'ai_ok', 'ai_flagged', 'ai_error', 'approved', 'rejected')),
  ai_result jsonb,
  ai_summary text,
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  analyzed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS courier_documents_user_idx ON courier_documents(user_id, created_at DESC);
ALTER TABLE courier_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owner reads own documents" ON courier_documents;
CREATE POLICY "Owner reads own documents" ON courier_documents FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR fb_is_admin());

-- Kurye yalnızca kendi adına, 'uploaded' durumunda ve sonuçsuz kayıt ekleyebilir
DROP POLICY IF EXISTS "Courier inserts own document" ON courier_documents;
CREATE POLICY "Courier inserts own document" ON courier_documents FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'uploaded' AND ai_result IS NULL AND ai_summary IS NULL
    AND reviewed_by IS NULL AND storage_path LIKE auth.uid()::text || '/%'
    AND EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.user_type = 'courier')
  );

DROP POLICY IF EXISTS "Admins review documents" ON courier_documents;
CREATE POLICY "Admins review documents" ON courier_documents FOR UPDATE TO authenticated
  USING (fb_is_admin()) WITH CHECK (fb_is_admin());

GRANT SELECT, INSERT ON courier_documents TO authenticated;
GRANT UPDATE ON courier_documents TO authenticated;        -- RLS: yalnız admin
GRANT ALL ON courier_documents TO service_role;

-- ---------------------------------------------------------------------------
-- Özel depo (yalnız Supabase'de bulunur; yerel testte atlanır)
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regnamespace('storage') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('courier-docs', 'courier-docs', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
    ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 5242880,
      allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

    DROP POLICY IF EXISTS "courier-docs owner insert" ON storage.objects;
    CREATE POLICY "courier-docs owner insert" ON storage.objects FOR INSERT TO authenticated
      WITH CHECK (bucket_id = 'courier-docs' AND (storage.foldername(name))[1] = auth.uid()::text);

    DROP POLICY IF EXISTS "courier-docs owner read" ON storage.objects;
    CREATE POLICY "courier-docs owner read" ON storage.objects FOR SELECT TO authenticated
      USING (bucket_id = 'courier-docs' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.fb_is_admin()));

    DROP POLICY IF EXISTS "courier-docs owner delete" ON storage.objects;
    CREATE POLICY "courier-docs owner delete" ON storage.objects FOR DELETE TO authenticated
      USING (bucket_id = 'courier-docs' AND (storage.foldername(name))[1] = auth.uid()::text);
  END IF;
END $$;

