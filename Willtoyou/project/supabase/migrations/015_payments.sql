-- WillToYou 015: PayTR ödemeleri (üyelik ve hediye siparişi).
--
-- Akış: "paytr-token" fonksiyonu tutarı SUNUCUDA hesaplar, bu tabloya "pending" kayıt açar ve PayTR'den ödeme belirteci alır →
-- kullanıcı PayTR'nin güvenli sayfasında öder → PayTR "paytr-callback" adresine imzalı bildirim yollar → paytr_fulfill() ödemeyi
-- uygular (üyelik süresi ya da sipariş durumu). Tutar, kullanıcı ve ürün istemciden hiçbir zaman gelmez.
-- İstemci yalnızca kendi ödemelerini OKUYABİLİR; yazma yalnızca servis rolüyle (edge fonksiyonları) yapılır.

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  merchant_oid text not null unique check (merchant_oid ~ '^[A-Za-z0-9]{10,64}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('plan', 'gift')),
  ref jsonb not null default '{}'::jsonb,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null check (currency in ('TRY', 'USD', 'EUR')),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  failed_reason text not null default '',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payments_user_idx on public.payments (user_id, created_at desc);
create index if not exists payments_status_idx on public.payments (status, created_at desc);
alter table public.payments enable row level security;

drop policy if exists payments_select_own on public.payments;
create policy payments_select_own on public.payments for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.payments from anon, authenticated;

-- ───────────── Ödemeyi uygula (yalnızca servis rolü; tekrar çağrılsa da bir kez uygulanır) ─────────────
create or replace function public.paytr_fulfill(p_oid text, p_success boolean, p_amount integer, p_reason text default '')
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
revoke all on function public.paytr_fulfill(text, boolean, integer, text) from public, anon, authenticated;
grant execute on function public.paytr_fulfill(text, boolean, integer, text) to service_role;

-- ───────────── Yönetici görünümü ─────────────
create or replace function public.admin_payments(p_limit integer default 200)
returns table (
  id uuid, created_at timestamptz, paid_at timestamptz, status text, kind text, ref jsonb,
  amount_cents integer, currency text, failed_reason text, user_email text, user_name text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  return query
    select p.id, p.created_at, p.paid_at, p.status, p.kind, p.ref, p.amount_cents, p.currency, p.failed_reason,
           coalesce(u.email, ''), coalesce(u.full_name, '')
    from public.payments p
    left join public.profiles u on u.id = p.user_id
    order by p.created_at desc
    limit least(greatest(p_limit, 1), 500);
end;
$$;
revoke execute on function public.admin_payments(integer) from public, anon;
grant execute on function public.admin_payments(integer) to authenticated;
