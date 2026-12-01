-- 017: Yönetici işlemleri yalnızca e-posta koduyla doğrulanmış oturumlarda çalışır.
-- Şifreyle açılmış bir oturum (şifre çalınsa bile) yönetici yetkisi taşımaz; yönetici, e-postasına gelen kodu girmelidir.
--
-- ÇALIŞTIRMA SIRASI (yönetici panelinden kilitlenmemek için):
--   1) Supabase > Authentication > Emails > "Magic Link" şablonuna {{ .Token }} (kod) ekleyin
--      (hazır metin: supabase/email-templates/admin-login-code.html) ve kaydedin.
--   2) Yeni yönetim uygulamasını kurun ve kodla giriş yapabildiğinizi görün.
--   3) Bu dosyayı çalıştırın.
--
-- Geri almak gerekirse (yalnızca acil durumda), SQL Editor'de şunu çalıştırın:
--   create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as
--   $f$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and is_active) $f$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  )
  and exists (
    -- Oturumun açılış yöntemleri (JWT "amr"): e-posta kodu (otp), sihirli bağlantı ya da şifre sıfırlama kodu
    select 1
      from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) as a
     where a ->> 'method' in ('otp', 'magiclink', 'recovery')
  );
$$;

-- Kontrol: bu sorgu SQL Editor'de false döner (Editor bir kullanıcı oturumu değildir); hata vermemesi yeterli.
select public.is_admin() as editor_is_admin;
