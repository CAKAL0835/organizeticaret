-- WillToYou 007: motor nabız kaydı, uyarı e-postası ve uygulama hata kayıtları
-- Supabase > SQL Editor'de bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.

alter table public.engine_settings add column if not exists last_tick_at timestamptz;
alter table public.engine_settings add column if not exists last_tick_summary jsonb;
alter table public.engine_settings add column if not exists alert_email text;
alter table public.engine_settings add column if not exists last_alert_at timestamptz;

-- Uygulamadan gelen çökme/hata kayıtları (kişisel veri içermez; yalnızca servis anahtarıyla yazılır/okunur)
create table if not exists public.client_errors (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  platform text not null default 'web',
  app_version text not null default '',
  message text not null default '',
  stack text not null default '',
  path text not null default ''
);
create index if not exists client_errors_created_idx on public.client_errors (created_at desc);
alter table public.client_errors enable row level security;
drop policy if exists "client_errors_admin_read" on public.client_errors;
create policy "client_errors_admin_read" on public.client_errors for select using (public.is_admin());

create or replace function public.admin_client_errors(p_limit integer default 100)
returns table (id uuid, created_at timestamptz, platform text, app_version text, message text, stack text, path text)
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  return query
    select e.id, e.created_at, e.platform, e.app_version, e.message, e.stack, e.path
      from public.client_errors e
     order by e.created_at desc
     limit least(greatest(p_limit, 1), 500);
end;
$$;
revoke all on function public.admin_client_errors(integer) from public, anon;
grant execute on function public.admin_client_errors(integer) to authenticated;

-- Nabız ve haftalık rapor zamanlayıcıları: mevcut motor işinin gizli anahtarını OKUYUP kopyalar,
-- bu yüzden gizli anahtarı yeniden yazmanıza gerek yoktur.
do $$
declare
  cmd text;
begin
  select command into cmd from cron.job where jobname = 'willtoyou-engine' limit 1;
  if cmd is null then
    raise notice 'willtoyou-engine işi bulunamadı; önce motor zamanlayıcısını kurun.';
    return;
  end if;
  perform cron.schedule('willtoyou-watch', '17 * * * *', replace(cmd, 'engine-tick', 'engine-watch'));
  perform cron.schedule(
    'willtoyou-weekly', '0 6 * * 1',
    replace(replace(cmd, 'engine-tick', 'engine-watch'), $b$body := '{}'::jsonb$b$, $b$body := '{"mode":"weekly"}'::jsonb$b$)
  );
end $$;
