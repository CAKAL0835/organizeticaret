-- 009: Planlanan çekiliş tarihi, sepet (çoklu ödeme) ve hedefli bildirim.
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın (tekrar çalıştırmak zararsızdır). 006-008 önce çalışmış olmalı.
-- ÖNEMLİ: Sepet ödemesi için bu dosyadan SONRA paytr-create-payment ve paytr-callback fonksiyonları yeniden yüklenmelidir.

-- ---------------------------------------------------------------- 1) Planlanan çekiliş tarihi
alter table public.listings add column if not exists draw_date timestamptz;
create index if not exists listings_draw_date_idx on public.listings (draw_date);

-- Satıcı, ilan onaylandıktan sonra çekiliş tarihini de değiştiremesin (yönetici değiştirebilir).
create or replace function public.protect_listing_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and auth.uid() is not null then
    new.status := old.status;
    new.tickets_sold := old.tickets_sold;
    new.approved_at := old.approved_at;
    new.drawn_at := old.drawn_at;
    new.rejection_reason := old.rejection_reason;
    new.seller_id := old.seller_id;
    if old.status <> 'pending' then
      new.target_amount := old.target_amount;
      new.ticket_price := old.ticket_price;
      new.total_tickets := old.total_tickets;
      new.draw_date := old.draw_date;
    end if;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------- 2) Büyük siparişlerde hızlı bilet üretimi
-- (Sipariş başına bilet sınırı kalktığı için bilet satırları tek sorguyla eklenir; davranış aynıdır.)
create or replace function public.fulfill_order(p_order_id uuid, p_provider text, p_reference text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_listing public.listings%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'sipariş bulunamadı';
  end if;
  if v_order.status <> 'pending' then
    raise exception 'sipariş beklemede değil';
  end if;

  select * into v_listing from public.listings where id = v_order.listing_id for update;
  if v_listing.status <> 'active'
     or v_listing.total_tickets - v_listing.tickets_sold < v_order.quantity then
    update public.orders set status = 'failed' where id = p_order_id;
    raise exception 'bilet kalmadı; ödeme iade edilmeli';
  end if;

  insert into public.tickets (listing_id, user_id, order_id, ticket_number)
  select v_order.listing_id, v_order.user_id, p_order_id, v_listing.tickets_sold + g
    from generate_series(1, v_order.quantity) as g;

  update public.listings
     set tickets_sold = tickets_sold + v_order.quantity,
         status = case
                    when tickets_sold + v_order.quantity >= total_tickets then 'sold_out'
                    else status
                  end
   where id = v_order.listing_id;

  update public.orders
     set status = 'paid',
         payment_provider = p_provider,
         provider_reference = p_reference,
         paid_at = now()
   where id = p_order_id;
end;
$$;

revoke all on function public.fulfill_order(uuid, text, text) from public, anon, authenticated;
grant execute on function public.fulfill_order(uuid, text, text) to service_role;

-- ---------------------------------------------------------------- 3) Sepet: sipariş grubu
create table if not exists public.order_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  provider_reference text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists order_groups_user_idx on public.order_groups (user_id);

alter table public.order_groups enable row level security;
drop policy if exists "order_groups_select_own" on public.order_groups;
create policy "order_groups_select_own" on public.order_groups
  for select using (user_id = auth.uid() or public.is_admin());
-- Yazma yalnızca aşağıdaki işlev ve sunucu (service role) üzerinden yapılır; istemciye doğrudan yazma izni verilmez.

alter table public.orders add column if not exists group_id uuid references public.order_groups(id) on delete restrict;
create index if not exists orders_group_idx on public.orders (group_id);

-- Sepetteki her çekiliş için ayrı bir bekleyen sipariş açar (tüm kurallar create_order ile aynı) ve hepsini bir grupta toplar.
-- Biri başarısız olursa (bilet kalmadı, bakım modu vb.) hiçbir şey oluşturulmaz.
create or replace function public.create_cart_order(p_items jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_group uuid;
  v_item record;
  v_order uuid;
begin
  if auth.uid() is null then
    raise exception 'giriş yapmalısınız';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then
    raise exception 'sepet 1 ile 20 çekiliş içermeli';
  end if;

  insert into public.order_groups (user_id) values (auth.uid()) returning id into v_group;

  for v_item in
    select (e->>'listing_id')::uuid as listing_id, sum((e->>'quantity')::int)::int as quantity
      from jsonb_array_elements(p_items) as e
     group by 1
  loop
    v_order := public.create_order(v_item.listing_id, v_item.quantity);
    update public.orders set group_id = v_group where id = v_order;
  end loop;

  return v_group;
end;
$$;

revoke all on function public.create_cart_order(jsonb) from public, anon;
grant execute on function public.create_cart_order(jsonb) to authenticated;

-- ---------------------------------------------------------------- 4) Hedefli bildirim: profil alanları
alter table public.profiles add column if not exists country text;
alter table public.profiles add column if not exists region text;
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists gender text;

alter table public.profiles drop constraint if exists profiles_gender_check;
alter table public.profiles add constraint profiles_gender_check check (gender is null or gender in ('female', 'male', 'other'));
alter table public.profiles drop constraint if exists profiles_country_check;
alter table public.profiles add constraint profiles_country_check check (country is null or country ~ '^[A-Z]{2}$');

create index if not exists profiles_country_city_idx on public.profiles (country, city);

-- Hedef kitle sayısı (yalnızca yönetici). Boş filtre = herkes.
create or replace function public.admin_notification_audience(p_country text, p_region text, p_city text, p_gender text)
returns int
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n int;
begin
  if not public.is_admin() then
    raise exception 'yetkisiz';
  end if;
  select count(*) into n
    from public.profiles p
   where p.is_active
     and (nullif(trim(p_country), '') is null or upper(p.country) = upper(trim(p_country)))
     and (nullif(trim(p_region), '') is null or lower(trim(p.region)) = lower(trim(p_region)))
     and (nullif(trim(p_city), '') is null or lower(trim(p.city)) = lower(trim(p_city)))
     and (nullif(trim(p_gender), '') is null or p.gender = trim(p_gender));
  return n;
end;
$$;

revoke all on function public.admin_notification_audience(text, text, text, text) from public, anon;
grant execute on function public.admin_notification_audience(text, text, text, text) to authenticated;

-- Bildirimi hedefe gönderir (yalnızca yönetici). Filtre yoksa herkese tek kayıt (user_id boş), varsa eşleşen her kullanıcıya ayrı kayıt.
create or replace function public.admin_send_notification(p_title text, p_body text, p_country text, p_region text, p_city text, p_gender text)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
  v_filtered boolean;
begin
  if not public.is_admin() then
    raise exception 'yetkisiz';
  end if;
  if coalesce(trim(p_title), '') = '' or coalesce(trim(p_body), '') = '' then
    raise exception 'başlık ve metin boş olamaz';
  end if;
  if length(p_title) > 120 or length(p_body) > 2000 then
    raise exception 'başlık en fazla 120, metin en fazla 2000 karakter olabilir';
  end if;

  v_filtered := nullif(trim(p_country), '') is not null or nullif(trim(p_region), '') is not null
             or nullif(trim(p_city), '') is not null or nullif(trim(p_gender), '') is not null;

  if not v_filtered then
    insert into public.notifications (user_id, title, body, created_by) values (null, trim(p_title), trim(p_body), auth.uid());
    select count(*) into v_count from public.profiles where is_active;
  else
    insert into public.notifications (user_id, title, body, created_by)
    select p.id, trim(p_title), trim(p_body), auth.uid()
      from public.profiles p
     where p.is_active
       and (nullif(trim(p_country), '') is null or upper(p.country) = upper(trim(p_country)))
       and (nullif(trim(p_region), '') is null or lower(trim(p.region)) = lower(trim(p_region)))
       and (nullif(trim(p_city), '') is null or lower(trim(p.city)) = lower(trim(p_city)))
       and (nullif(trim(p_gender), '') is null or p.gender = trim(p_gender));
    get diagnostics v_count = row_count;
  end if;

  insert into public.audit_log (actor_id, action, entity, details)
  values (auth.uid(), 'notification_sent', 'notifications',
          jsonb_build_object('title', trim(p_title), 'country', p_country, 'region', p_region, 'city', p_city, 'gender', p_gender, 'recipients', v_count));
  return v_count;
end;
$$;

revoke all on function public.admin_send_notification(text, text, text, text, text, text) from public, anon;
grant execute on function public.admin_send_notification(text, text, text, text, text, text) to authenticated;
