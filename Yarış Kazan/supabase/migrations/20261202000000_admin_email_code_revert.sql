-- Yönetici girişindeki e-posta kodu adımı kaldırıldı (20261201000000_admin_email_code.sql geri alınır).
-- is_admin() yeniden yalnızca profildeki is_admin alanına bakar; şifreyle giren yönetici yetkili olur.
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

drop function if exists public.admin_mark_password_step();
drop table if exists public.admin_login_steps;
