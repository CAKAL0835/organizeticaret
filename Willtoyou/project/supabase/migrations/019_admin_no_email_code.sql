-- Yönetim girişinde e-posta kodu adımı kaldırıldı: yönetici = profiles.role = 'admin' (e-posta + şifre ile giriş yeterli).
-- Kod tabloları ve işlevleri zararsız olarak yerinde kalır, artık kullanılmaz.

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
