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
