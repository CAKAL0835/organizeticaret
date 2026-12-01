-- =====================================================================
-- Tablo erişim izinleri (GRANT)
-- Bu projede yeni tablolar Data API'ye otomatik açılmıyor; uygulamalar
-- "permission denied for table ... (42501)" hatası alıyor.
-- Hangi satırın kime görüneceğini yine RLS politikaları belirler; bu dosya
-- yalnızca rollerin tablolara erişebilmesini sağlar.
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın.
-- =====================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Girişsiz ziyaretçi (giriş ekranı): yalnızca ayarlar ve sunucular okunur
grant select on public.settings, public.hosts to anon;

-- Girişli kullanıcılar ve yöneticiler: erişim RLS politikalarıyla sınırlanır
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;

-- RLS politikalarında ve uygulamada kullanılan fonksiyonlar
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.my_referral_count() to authenticated;
grant execute on function public.contest_stats(uuid) to authenticated;
grant execute on function public.select_finalists(uuid) to authenticated;
grant execute on function public.declare_winner(uuid, uuid) to authenticated;
grant execute on function public.submit_iban(uuid, text) to authenticated;

-- Bundan sonra eklenecek tablolar için de aynı izinler
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;
