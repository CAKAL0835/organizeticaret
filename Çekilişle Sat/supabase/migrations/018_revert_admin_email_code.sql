-- 018: Yönetici girişindeki e-posta kodu zorunluluğunu (017) kaldırır; is_admin() eski haline döner.
-- Yönetici yalnızca rolüne (profiles.role = 'admin' ve aktif) göre tanınır. Tekrar çalıştırmak zararsızdır.
-- Bu dosyayı, şifre ile girilen yeni yönetim uygulamasını kurduktan sonra (ya da hemen) çalıştırın.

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
  );
$$;

select public.is_admin() as editor_is_admin;
