-- Aylık üyelik süresi dolunca plan kendiliğinden ücretsize döner.
-- (Yönetici elle süresiz verdiyse subscription_end boştur, o planlara dokunulmaz.)
create or replace function public.expire_subscriptions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  update public.profiles
     set plan = 'free', subscription_end = null
   where plan <> 'free'
     and subscription_end is not null
     and subscription_end < now();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.expire_subscriptions() from public, anon, authenticated;
grant execute on function public.expire_subscriptions() to service_role;

-- Saatlik zamanlayıcı (pg_cron açıksa). Açık değilse fonksiyon yine de elle çağrılabilir.
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('willtoyou-expire', '5 * * * *', 'select public.expire_subscriptions()');
  else
    raise notice 'pg_cron kapalı; zamanlayıcı kurulmadı.';
  end if;
end $$;
