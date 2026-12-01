-- WillToYou: teslimat ve ölüm tespiti motoru
-- 001_init.sql çalıştırıldıktan sonra Supabase > SQL Editor'da bir kez çalıştırın.

-- ───────────── Profil: motor durumu ─────────────
alter table public.profiles
  add column if not exists engine_status text not null default 'active',
  add column if not exists warnings_sent integer not null default 0,
  add column if not exists last_warning_at timestamptz,
  add column if not exists pending_since timestamptz,
  add column if not exists deceased_at timestamptz,
  add column if not exists paused_until timestamptz,
  add column if not exists language text not null default 'tr';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_engine_status_check') then
    alter table public.profiles
      add constraint profiles_engine_status_check check (engine_status in ('active', 'pending', 'deceased'));
  end if;
end $$;

-- ───────────── Kişiler / içerikler ─────────────
alter table public.contacts add column if not exists is_trusted boolean not null default false;
alter table public.messages add column if not exists contact_id uuid references public.contacts(id) on delete set null;
alter table public.videos add column if not exists contact_id uuid references public.contacts(id) on delete set null;

-- ───────────── Motor ayarları (tek satır) ─────────────
create table if not exists public.engine_settings (
  id integer primary key default 1 check (id = 1),
  warning_days integer[] not null default '{7,14,21,28}',
  decision_days integer not null default 30,
  min_hours_after_last_warning integer not null default 48,
  trusted_wait_days integer not null default 7,
  app_url text not null default 'http://localhost:5173'
);
insert into public.engine_settings (id) values (1) on conflict (id) do nothing;
alter table public.engine_settings enable row level security;
drop policy if exists "engine_settings_admin" on public.engine_settings;
create policy "engine_settings_admin" on public.engine_settings for all using (public.is_admin()) with check (public.is_admin());

-- ───────────── Olay kaydı (denetim) ─────────────
create table if not exists public.engine_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists engine_events_user_idx on public.engine_events (user_id, created_at desc);
alter table public.engine_events enable row level security;
drop policy if exists "engine_events_owner_read" on public.engine_events;
drop policy if exists "engine_events_admin_read" on public.engine_events;
create policy "engine_events_owner_read" on public.engine_events for select using (user_id = auth.uid());
create policy "engine_events_admin_read" on public.engine_events for select using (public.is_admin());

-- ───────────── Güvenilir kişi doğrulamaları ─────────────
create table if not exists public.death_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid references public.contacts(id) on delete set null,
  contact_name text not null default '',
  contact_email text not null default '',
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  status text not null default 'pending' check (status in ('pending', 'alive', 'confirmed')),
  created_at timestamptz not null default now(),
  responded_at timestamptz
);
create index if not exists death_checks_user_idx on public.death_checks (user_id, status);
-- Yalnızca service role erişir (politika yok).
alter table public.death_checks enable row level security;

-- ───────────── Teslimatlar ─────────────
create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('message', 'video', 'diary')),
  item_id uuid,
  contact_id uuid references public.contacts(id) on delete set null,
  recipient_name text not null default '',
  channel text not null,
  to_address text not null default '',
  scheduled_for timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped', 'cancelled')),
  attempts integer not null default 0,
  last_error text,
  sent_at timestamptz,
  opened_at timestamptz,
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now()
);
create index if not exists deliveries_due_idx on public.deliveries (status, scheduled_for);
create index if not exists deliveries_user_idx on public.deliveries (user_id);
create unique index if not exists deliveries_item_unique on public.deliveries (kind, item_id, contact_id, channel) where item_id is not null;
create unique index if not exists deliveries_diary_unique on public.deliveries (user_id, contact_id, channel) where kind = 'diary';
alter table public.deliveries enable row level security;
drop policy if exists "deliveries_owner_read" on public.deliveries;
drop policy if exists "deliveries_admin_read" on public.deliveries;
create policy "deliveries_owner_read" on public.deliveries for select using (user_id = auth.uid());
create policy "deliveries_admin_read" on public.deliveries for select using (public.is_admin());

-- ───────────── Kullanıcı kendi motor sütunlarını değiştiremesin ─────────────
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.plan := old.plan;
    new.subscription_end := old.subscription_end;
    if coalesce(current_setting('willtoyou.engine_rpc', true), '') <> '1' then
      new.engine_status := old.engine_status;
      new.warnings_sent := old.warnings_sent;
      new.last_warning_at := old.last_warning_at;
      new.pending_since := old.pending_since;
      new.deceased_at := old.deceased_at;
      new.paused_until := old.paused_until;
    end if;
  end if;
  return new;
end;
$$;

-- ───────────── Giriş yapıldı: her şeyi sıfırla ─────────────
-- (profiles_protect'ten SONRA çalışması için adı alfabetik olarak sonra gelir)
create or replace function public.profiles_on_seen()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and auth.uid() = new.id and new.last_seen_at > old.last_seen_at then
    if old.engine_status = 'deceased' then
      update public.deliveries set status = 'cancelled' where user_id = new.id and status = 'pending';
      insert into public.engine_events (user_id, kind, detail) values (new.id, 'revived', '{}');
    elsif old.engine_status = 'pending' or old.warnings_sent > 0 then
      insert into public.engine_events (user_id, kind, detail) values (new.id, 'reset', jsonb_build_object('warnings', old.warnings_sent));
    end if;
    update public.death_checks set status = 'alive', responded_at = now() where user_id = new.id and status = 'pending';
    new.engine_status := 'active';
    new.warnings_sent := 0;
    new.pending_since := null;
    new.deceased_at := null;
    new.last_warning_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_seen on public.profiles;
create trigger profiles_seen before update on public.profiles
  for each row execute function public.profiles_on_seen();

-- ───────────── Tatil modu ─────────────
create or replace function public.set_pause(p_days integer)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare until_ts timestamptz;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  perform set_config('willtoyou.engine_rpc', '1', true);
  until_ts := case when p_days <= 0 then null else now() + make_interval(days => least(p_days, 60)) end;
  update public.profiles set paused_until = until_ts where id = auth.uid();
  insert into public.engine_events (user_id, kind, detail)
    values (auth.uid(), case when until_ts is null then 'pause_off' else 'pause_on' end, jsonb_build_object('until', until_ts));
  return until_ts;
end;
$$;
revoke all on function public.set_pause(integer) from public;
grant execute on function public.set_pause(integer) to authenticated;

-- ───────────── Teslimatları oluştur (yalnızca service role) ─────────────
create or replace function public.activate_deliveries(p_user uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  total integer := 0;
  rc integer;
  r record;
  ch text;
  addr text;
  chans text[];
begin
  for r in
    select 'message'::text as kind, m.id as item_id, m.contact_id, m.recipient_name, m.delivery_options as opts, coalesce(m.send_at, now()) as at
      from public.messages m where m.user_id = p_user
    union all
    select 'video'::text, v.id, v.contact_id, v.recipient_name, v.delivery_options, coalesce(v.send_at, now())
      from public.videos v where v.user_id = p_user
  loop
    chans := case when coalesce(array_length(r.opts, 1), 0) = 0 then array['email'] else r.opts end;
    foreach ch in array chans loop
      addr := null;
      if r.contact_id is not null then
        select case ch
                 when 'email' then c.email
                 when 'sms' then c.phone
                 when 'whatsapp' then coalesce(nullif(c.whatsapp, ''), c.phone)
                 when 'telegram' then c.telegram
                 when 'facebook' then c.facebook
                 when 'instagram' then c.instagram
                 else null
               end
          into addr from public.contacts c where c.id = r.contact_id;
      end if;
      insert into public.deliveries (user_id, kind, item_id, contact_id, recipient_name, channel, to_address, scheduled_for, status, last_error)
      values (
        p_user, r.kind, r.item_id, r.contact_id, r.recipient_name, ch, coalesce(addr, ''), r.at,
        case when ch = 'email' and coalesce(addr, '') <> '' then 'pending' else 'skipped' end,
        case when ch <> 'email' then 'channel_not_supported' when coalesce(addr, '') = '' then 'no_address' else null end
      )
      on conflict do nothing;
      get diagnostics rc = row_count;
      total := total + rc;
    end loop;
  end loop;

  -- Günlük: seçili alıcılara, kayıtların tamamı tek teslimatta
  if exists (select 1 from public.diary_entries where user_id = p_user) then
    for r in
      select c.id as contact_id, c.name, c.email
        from public.diary_recipients d join public.contacts c on c.id = d.contact_id
       where d.user_id = p_user
    loop
      insert into public.deliveries (user_id, kind, contact_id, recipient_name, channel, to_address, scheduled_for, status, last_error)
      values (p_user, 'diary', r.contact_id, r.name, 'email', coalesce(r.email, ''), now(),
              case when coalesce(r.email, '') <> '' then 'pending' else 'skipped' end,
              case when coalesce(r.email, '') = '' then 'no_address' else null end)
      on conflict do nothing;
      get diagnostics rc = row_count;
      total := total + rc;
    end loop;
  end if;

  perform set_config('willtoyou.engine_rpc', '1', true);
  update public.profiles set engine_status = 'deceased', deceased_at = now(), pending_since = null where id = p_user;
  insert into public.engine_events (user_id, kind, detail) values (p_user, 'deceased', jsonb_build_object('deliveries', total));
  return total;
end;
$$;
revoke all on function public.activate_deliveries(uuid) from public, anon, authenticated;

-- ───────────── Zamanlanmış çalıştırma (saatlik) ─────────────
-- Önce Dashboard > Database > Extensions bölümünden pg_cron ve pg_net'i açın.
-- Aşağıdaki iki satırı kendi değerlerinizle doldurup AYRICA çalıştırın (README-engine.md):
--
-- select cron.schedule('willtoyou-engine', '0 * * * *', $$
--   select net.http_post(
--     url := 'https://PROJE_REF.supabase.co/functions/v1/engine-tick',
--     headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'CRON_SIFRENIZ'),
--     body := '{}'::jsonb
--   );
-- $$);
