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
