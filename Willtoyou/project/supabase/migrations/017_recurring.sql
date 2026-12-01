-- WillToYou 017: aylık otomatik yenileme (PayTR kart saklama).
--
-- Kullanıcı ilk ödemede "her ay otomatik yenilensin" kutusunu işaretlerse PayTR kartı saklar ve bildirimde "utoken" yollar.
-- Burada yalnızca bu belirteç tutulur (kart bilgisi hiçbir zaman bizde değildir). "subscription-renew" fonksiyonu saatlik
-- çalışır, süresi bitmek üzere olan üyelikleri kayıtlı karttan tahsil eder; başarısız olursa en fazla 3 kez dener.

create table if not exists public.billing_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  utoken text not null,
  plan text not null check (plan in ('silver', 'platinum', 'gold')),
  auto_renew boolean not null default true,
  fail_count integer not null default 0,
  last_attempt_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.billing_profiles enable row level security;
drop policy if exists billing_select_own on public.billing_profiles;
create policy billing_select_own on public.billing_profiles for select to authenticated using (user_id = auth.uid());
-- Kullanıcı kendi satırını görebilir ama "utoken" sütununu okuyamaz; yazma yalnızca servis rolüyle / set_auto_renew ile
revoke all on public.billing_profiles from anon, authenticated;
grant select (user_id, plan, auto_renew, fail_count) on public.billing_profiles to authenticated;

alter table public.payments add column if not exists callback_fields text not null default '';

-- ───────────── Ödemeyi uygula (utoken ve yenileme bilgisiyle genişletildi) ─────────────
drop function if exists public.paytr_fulfill(text, boolean, integer, text);
create or replace function public.paytr_fulfill(p_oid text, p_success boolean, p_amount integer, p_reason text default '', p_utoken text default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  pay public.payments%rowtype;
  v_plan text;
  v_months integer;
  v_base timestamptz;
  v_end timestamptz;
begin
  select * into pay from public.payments where merchant_oid = p_oid for update;
  if not found then
    return 'unknown';
  end if;
  if pay.status <> 'pending' then
    return pay.status; -- PayTR aynı bildirimi tekrar yollayabilir; ikinci kez uygulanmaz
  end if;

  if not p_success then
    update public.payments set status = 'failed', failed_reason = left(coalesce(p_reason, ''), 300) where id = pay.id;
    if coalesce(pay.ref ->> 'recurring', '') = 'true' then
      update public.billing_profiles
         set fail_count = fail_count + 1, auto_renew = case when fail_count + 1 >= 3 then false else auto_renew end, updated_at = now()
       where user_id = pay.user_id;
    end if;
    return 'failed';
  end if;

  -- Ödenen tutar, bizim hesapladığımızla birebir aynı olmalı
  if p_amount is distinct from pay.amount_cents then
    update public.payments set status = 'failed', failed_reason = 'amount_mismatch' where id = pay.id;
    return 'failed';
  end if;

  if pay.kind = 'plan' then
    v_plan := pay.ref ->> 'plan';
    v_months := coalesce((pay.ref ->> 'months')::integer, 1);
    select case when plan = v_plan and subscription_end is not null and subscription_end > now() then subscription_end else now() end
      into v_base from public.profiles where id = pay.user_id;
    v_end := v_base + make_interval(months => v_months);
    update public.profiles set plan = v_plan, subscription_end = v_end where id = pay.user_id;

    if coalesce(pay.ref ->> 'store_card', '') = 'true' and coalesce(p_utoken, '') <> '' then
      insert into public.billing_profiles (user_id, utoken, plan, auto_renew, fail_count)
      values (pay.user_id, p_utoken, v_plan, true, 0)
      on conflict (user_id) do update
        set utoken = excluded.utoken, plan = excluded.plan, auto_renew = true, fail_count = 0, updated_at = now();
    else
      -- kartı yeniden kaydetmediyse mevcut yenileme kaydı yeni planı izlesin
      update public.billing_profiles set plan = v_plan, fail_count = 0, updated_at = now() where user_id = pay.user_id;
    end if;
  elsif pay.kind = 'gift' then
    update public.gift_orders
       set status = 'paid'
     where user_id = pay.user_id
       and status = 'selected'
       and id in (select (jsonb_array_elements_text(pay.ref -> 'order_ids'))::uuid);
  end if;

  update public.payments set status = 'paid', paid_at = now() where id = pay.id;
  return 'paid';
end;
$$;
revoke all on function public.paytr_fulfill(text, boolean, integer, text, text) from public, anon, authenticated;
grant execute on function public.paytr_fulfill(text, boolean, integer, text, text) to service_role;

-- ───────────── Kullanıcı otomatik yenilemeyi kapatıp açabilir ─────────────
create or replace function public.set_auto_renew(p_on boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return false;
  end if;
  update public.billing_profiles
     set auto_renew = p_on, fail_count = case when p_on then 0 else fail_count end, updated_at = now()
   where user_id = auth.uid();
  return found;
end;
$$;
revoke all on function public.set_auto_renew(boolean) from public, anon;
grant execute on function public.set_auto_renew(boolean) to authenticated;

-- ───────────── Yenilenecek üyelikler (servis rolü) ─────────────
create or replace function public.renewals_due()
returns table (user_id uuid, email text, full_name text, phone text, plan text, utoken text)
language sql
security definer
set search_path = public
as $$
  select b.user_id, p.email, p.full_name, p.phone, b.plan, b.utoken
    from public.billing_profiles b
    join public.profiles p on p.id = b.user_id
   where b.auto_renew
     and b.fail_count < 3
     and p.plan = b.plan
     and p.subscription_end is not null
     and p.subscription_end <= now() + interval '1 day'
     and (b.last_attempt_at is null or b.last_attempt_at < now() - interval '20 hours');
$$;
revoke all on function public.renewals_due() from public, anon, authenticated;
grant execute on function public.renewals_due() to service_role;

-- Yenileme deneniyorken üyelik hemen düşmesin: otomatik yenilemesi açık olanlara 3 gün ek süre
create or replace function public.expire_subscriptions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  update public.profiles pr
     set plan = 'free', subscription_end = null
   where pr.plan <> 'free'
     and pr.subscription_end is not null
     and pr.subscription_end < now()
     and not exists (
       select 1 from public.billing_profiles b
        where b.user_id = pr.id and b.auto_renew and b.fail_count < 3 and pr.subscription_end > now() - interval '3 days'
     );
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.expire_subscriptions() from public, anon, authenticated;
grant execute on function public.expire_subscriptions() to service_role;

-- Saatlik yenileme zamanlayıcısı: mevcut motor işinin gizli anahtarını OKUYUP kopyalar (007 ile aynı yöntem)
do $$
declare
  cmd text;
begin
  select command into cmd from cron.job where jobname = 'willtoyou-engine' limit 1;
  if cmd is null then
    raise notice 'willtoyou-engine işi bulunamadı; önce motor zamanlayıcısını kurun.';
    return;
  end if;
  perform cron.schedule('willtoyou-renew', '23 * * * *', replace(cmd, 'engine-tick', 'subscription-renew'));
end $$;
