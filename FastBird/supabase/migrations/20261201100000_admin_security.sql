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
