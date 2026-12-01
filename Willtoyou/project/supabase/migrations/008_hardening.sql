-- WillToYou 008: güvenlik sıkılaştırması (Supabase güvenlik danışmanı bulguları)
-- Tetikleyici fonksiyonları yalnızca veritabanının içinden çalışır; API üzerinden çağrılamaz.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.profiles_on_seen() from public, anon, authenticated;
revoke execute on function public.protect_profile_columns() from public, anon, authenticated;
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end $$;

-- Tatil modu yalnızca giriş yapmış kullanıcıya açık (anonim çağrı zaten işe yaramazdı)
revoke execute on function public.set_pause(integer) from public, anon;

-- Arama yolu sabitlenir
alter function public.next_occurrence(integer, integer, timestamptz) set search_path = public;
