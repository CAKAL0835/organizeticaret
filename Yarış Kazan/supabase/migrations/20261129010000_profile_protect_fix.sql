-- Profil koruması SQL Editor'dan (postgres) yapılan yönetici atamasını da engelliyordu.
-- Uygulama kullanıcıları (authenticated rolü) yine is_admin / is_banned / referral_code / email alanlarını değiştiremez.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
as $$
begin
  if not public.is_admin() and current_user not in ('postgres', 'supabase_admin', 'service_role') then
    new.is_admin := old.is_admin;
    new.is_banned := old.is_banned;
    new.referral_code := old.referral_code;
    new.email := old.email;
  end if;
  return new;
end;
$$;

-- Şirket yönetici hesabı
update public.profiles set is_admin = true where email = 'organizeticaretas@gmail.com';
