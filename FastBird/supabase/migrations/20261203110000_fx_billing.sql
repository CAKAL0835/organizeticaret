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
