-- =====================================================================
-- Kullanıcının kendi davet sayısı
-- profile_referral_counts görünümü RLS nedeniyle normal kullanıcıya hep 0 döner
-- (davet ettiği kişilerin profillerini göremez). Bu fonksiyon yalnızca sayıyı döndürür.
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın.
-- =====================================================================

create or replace function public.my_referral_count()
returns int
language sql
security definer
stable
set search_path = public
as $$
  select count(*)::int
  from public.profiles r
  where r.referred_by is not null
    and r.referred_by = (select referral_code from public.profiles where id = auth.uid());
$$;

revoke execute on function public.my_referral_count() from anon;
