-- WillToYou: yönetici paneli altyapısı
-- 001 ve 002 çalıştırıldıktan sonra Supabase > SQL Editor'da bir kez çalıştırın.
--
-- Güvenlik ilkeleri:
--  * Yönetici yetkisi YALNIZCA ikinci adım (TOTP) doğrulanmış oturumlarda geçerlidir (aal2).
--  * Yönetici kullanıcıların mektup/video/günlük/kişi İÇERİĞİNİ okuyamaz; yalnızca sayıları ve durumu görür.
--  * Tüm yönetici işlemleri RPC'ler üzerinden yapılır ve denetim kaydına yazılır.

-- ───────────── Yönetici = rol + ikinci adım doğrulaması ─────────────
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Yöneticinin doğrudan tablo yazması kapalı (yalnızca RPC); profil okuma açık kalır.
drop policy if exists "profiles_admin_all" on public.profiles;
drop policy if exists "profiles_admin_read" on public.profiles;
create policy "profiles_admin_read" on public.profiles for select using (public.is_admin());

-- Yönetici içerik tablolarını OKUYAMAZ (gizlilik taahhüdü).
drop policy if exists "contacts_admin_read" on public.contacts;
drop policy if exists "messages_admin_read" on public.messages;
drop policy if exists "videos_admin_read" on public.videos;
drop policy if exists "diary_entries_admin_read" on public.diary_entries;
drop policy if exists "diary_recipients_admin_read" on public.diary_recipients;

-- ───────────── Denetim kaydı ─────────────
create table if not exists public.admin_audit (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid,
  admin_email text not null default '',
  action text not null,
  target_user uuid,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_created_idx on public.admin_audit (created_at desc);
alter table public.admin_audit enable row level security;
drop policy if exists "admin_audit_read" on public.admin_audit;
create policy "admin_audit_read" on public.admin_audit for select using (public.is_admin());

create or replace function public.log_admin(p_action text, p_target uuid, p_detail jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_audit (admin_id, admin_email, action, target_user, detail)
  values (auth.uid(), coalesce((select email from public.profiles where id = auth.uid()), ''), p_action, p_target, coalesce(p_detail, '{}'));
end;
$$;
revoke all on function public.log_admin(text, uuid, jsonb) from public, anon, authenticated;

create or replace function public.require_admin()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;
end;
$$;
revoke all on function public.require_admin() from public, anon, authenticated;

-- ───────────── Herkese açık uygulama ayarları (fiyat, limit) ─────────────
create table if not exists public.app_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.app_config enable row level security;
drop policy if exists "app_config_read" on public.app_config;
create policy "app_config_read" on public.app_config for select using (true);

insert into public.app_config (key, value) values
  ('pricing', '{"silver":{"current":3,"original":6},"platinum":{"current":5,"original":10},"gold":{"current":10,"original":20},"discountPercentage":50,"campaignEndDate":""}'),
  ('limits', '{"silver":{"people":3,"messages":3,"videos":0},"platinum":{"people":5,"messages":3,"videos":2},"gold":{"people":20,"messages":10,"videos":10,"scheduledMessages":4,"scheduledVideos":4}}'),
  ('features', '{"diaryFeature":{"goldIncluded":true,"platinumAddonPrice":5,"maxRecipients":3}}')
on conflict (key) do nothing;

-- ───────────── Oturum bilgisi (arayüz için; yönetici olması gerekmez) ─────────────
create or replace function public.admin_whoami()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_build_object(
    'role', coalesce((select role from public.profiles where id = auth.uid()), 'none'),
    'aal', coalesce(auth.jwt() ->> 'aal', 'aal1')
  );
$$;

-- ───────────── Özet sayılar ─────────────
create or replace function public.admin_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  perform public.require_admin();
  select jsonb_build_object(
    'users_total', (select count(*) from public.profiles),
    'users_new_7d', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'users_active_30d', (select count(*) from public.profiles where last_seen_at > now() - interval '30 days'),
    'warned_users', (select count(*) from public.profiles where warnings_sent > 0 and engine_status = 'active'),
    'by_plan', (select coalesce(jsonb_object_agg(plan, c), '{}') from (select plan, count(*) c from public.profiles group by plan) x),
    'by_engine', (select coalesce(jsonb_object_agg(engine_status, c), '{}') from (select engine_status, count(*) c from public.profiles group by engine_status) x),
    'deliveries', (select coalesce(jsonb_object_agg(status, c), '{}') from (select status, count(*) c from public.deliveries group by status) x),
    'content', jsonb_build_object(
      'messages', (select count(*) from public.messages),
      'videos', (select count(*) from public.videos),
      'diary', (select count(*) from public.diary_entries)
    )
  ) into r;
  return r;
end;
$$;

-- ───────────── Kullanıcı listesi (içerik YOK, yalnızca sayılar) ─────────────
create or replace function public.admin_list_users(p_search text default '', p_limit integer default 50, p_offset integer default 0)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  perform public.require_admin();
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into r from (
    select p.id, p.email, p.full_name, p.role, p.plan, p.subscription_end, p.last_seen_at, p.created_at,
           p.engine_status, p.warnings_sent, p.paused_until, p.language,
           (select count(*) from public.messages m where m.user_id = p.id) as letters,
           (select count(*) from public.videos v where v.user_id = p.id) as videos,
           (select count(*) from public.diary_entries d where d.user_id = p.id) as diary,
           (select count(*) from public.contacts c where c.user_id = p.id and c.is_trusted) as trusted
      from public.profiles p
     where coalesce(p_search, '') = '' or p.email ilike '%' || p_search || '%' or p.full_name ilike '%' || p_search || '%'
     order by p.created_at desc
     limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0)
  ) t;
  return r;
end;
$$;

-- ───────────── Kullanıcı işlemleri ─────────────
create or replace function public.admin_set_plan(p_user uuid, p_plan text, p_end timestamptz)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  if p_plan not in ('free', 'silver', 'gold', 'platinum') then
    raise exception 'invalid plan';
  end if;
  update public.profiles set plan = p_plan, subscription_end = p_end where id = p_user;
  perform public.log_admin('set_plan', p_user, jsonb_build_object('plan', p_plan, 'end', p_end));
end;
$$;

create or replace function public.admin_revive_user(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  update public.deliveries set status = 'cancelled' where user_id = p_user and status = 'pending';
  delete from public.death_checks where user_id = p_user;
  update public.profiles
     set engine_status = 'active', warnings_sent = 0, last_warning_at = null, pending_since = null, deceased_at = null, last_seen_at = now()
   where id = p_user;
  perform public.log_admin('revive_user', p_user, '{}');
end;
$$;

create or replace function public.admin_cancel_deliveries(p_user uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  perform public.require_admin();
  update public.deliveries set status = 'cancelled' where user_id = p_user and status = 'pending';
  get diagnostics n = row_count;
  perform public.log_admin('cancel_deliveries', p_user, jsonb_build_object('count', n));
  return n;
end;
$$;

create or replace function public.admin_retry_delivery(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare uid uuid;
begin
  perform public.require_admin();
  update public.deliveries set status = 'pending', attempts = 0, last_error = null
   where id = p_id and status = 'failed'
  returning user_id into uid;
  perform public.log_admin('retry_delivery', uid, jsonb_build_object('delivery', p_id));
end;
$$;

-- ───────────── Motor olayları ve teslimatlar (adres maskeli) ─────────────
create or replace function public.admin_recent_events(p_limit integer default 100)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  perform public.require_admin();
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into r from (
    select e.id, e.kind, e.detail, e.created_at, e.user_id, p.email
      from public.engine_events e left join public.profiles p on p.id = e.user_id
     order by e.created_at desc
     limit least(greatest(p_limit, 1), 500)
  ) t;
  return r;
end;
$$;

create or replace function public.admin_recent_deliveries(p_limit integer default 100, p_status text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  perform public.require_admin();
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into r from (
    select d.id, d.kind, d.channel, d.status, d.attempts, d.last_error, d.scheduled_for, d.sent_at, d.opened_at, d.created_at,
           p.email as owner_email,
           case when position('@' in d.to_address) > 0 then regexp_replace(d.to_address, '(^.).*(@.*$)', '\1***\2')
                when d.to_address = '' then ''
                else '***' || right(d.to_address, 2) end as to_masked
      from public.deliveries d left join public.profiles p on p.id = d.user_id
     where p_status is null or d.status = p_status
     order by d.created_at desc
     limit least(greatest(p_limit, 1), 500)
  ) t;
  return r;
end;
$$;

-- ───────────── Motor ayarları ─────────────
create or replace function public.admin_update_settings(
  p_warning_days integer[], p_decision_days integer, p_min_hours integer, p_trusted_wait integer, p_app_url text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare i integer;
begin
  perform public.require_admin();
  if coalesce(array_length(p_warning_days, 1), 0) not between 1 and 8 then
    raise exception 'warning_days: 1-8 değer olmalı';
  end if;
  for i in 1 .. array_length(p_warning_days, 1) loop
    if p_warning_days[i] < 3 then raise exception 'ilk uyarı en az 3. gün olmalı'; end if;
    if i > 1 and p_warning_days[i] <= p_warning_days[i - 1] then raise exception 'uyarı günleri artan olmalı'; end if;
  end loop;
  if p_warning_days[array_length(p_warning_days, 1)] >= p_decision_days then raise exception 'karar günü son uyarıdan büyük olmalı'; end if;
  if p_decision_days not between 7 and 365 then raise exception 'karar günü 7-365 olmalı'; end if;
  if p_min_hours not between 0 and 240 then raise exception 'bekleme saati 0-240 olmalı'; end if;
  if p_trusted_wait not between 1 and 60 then raise exception 'güvenilir kişi bekleme günü 1-60 olmalı'; end if;
  if p_app_url !~ '^https?://' then raise exception 'adres http(s):// ile başlamalı'; end if;

  update public.engine_settings
     set warning_days = p_warning_days, decision_days = p_decision_days,
         min_hours_after_last_warning = p_min_hours, trusted_wait_days = p_trusted_wait, app_url = p_app_url
   where id = 1;
  perform public.log_admin('update_settings', null,
    jsonb_build_object('warning_days', p_warning_days, 'decision_days', p_decision_days, 'min_hours', p_min_hours, 'trusted_wait', p_trusted_wait, 'app_url', p_app_url));
end;
$$;

-- ───────────── Fiyat / limit ayarları ─────────────
create or replace function public.admin_set_config(p_key text, p_value jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  if p_key not in ('pricing', 'limits', 'features') then
    raise exception 'invalid key';
  end if;
  insert into public.app_config (key, value, updated_at, updated_by)
  values (p_key, p_value, now(), auth.uid())
  on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = auth.uid();
  perform public.log_admin('set_config', null, jsonb_build_object('key', p_key));
end;
$$;

-- ───────────── Denetim kaydı listesi ─────────────
create or replace function public.admin_audit_list(p_limit integer default 100)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare r jsonb;
begin
  perform public.require_admin();
  select coalesce(jsonb_agg(row_to_json(t)), '[]'::jsonb) into r from (
    select a.id, a.admin_email, a.action, a.target_user, a.detail, a.created_at, p.email as target_email
      from public.admin_audit a left join public.profiles p on p.id = a.target_user
     order by a.created_at desc
     limit least(greatest(p_limit, 1), 500)
  ) t;
  return r;
end;
$$;

-- ───────────── Yetkiler: yalnızca giriş yapmış kullanıcılar çağırabilir (içeride yönetici denetimi var) ─────────────
do $$
declare f text;
begin
  foreach f in array array[
    'admin_whoami()', 'admin_stats()', 'admin_list_users(text,integer,integer)', 'admin_set_plan(uuid,text,timestamptz)',
    'admin_revive_user(uuid)', 'admin_cancel_deliveries(uuid)', 'admin_retry_delivery(uuid)', 'admin_recent_events(integer)',
    'admin_recent_deliveries(integer,text)', 'admin_update_settings(integer[],integer,integer,integer,text)',
    'admin_set_config(text,jsonb)', 'admin_audit_list(integer)'
  ] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
