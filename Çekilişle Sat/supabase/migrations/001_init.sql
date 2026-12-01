-- Çekilişle Sat — başlangıç şeması, RLS ve yardımcı fonksiyonlar
-- Supabase Dashboard > SQL Editor içinde çalıştırın.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  address text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  is_active boolean not null default true,
  referral_code text unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 8),
  referred_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Kullanıcı kendi rolünü / aktiflik durumunu değiştiremesin.
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    new.is_active := old.is_active;
    new.referral_code := old.referral_code;
    new.referred_by := old.referred_by;
  end if;
  return new;
end;
$$;

create trigger protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ---------------------------------------------------------------- listings
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete restrict,
  title text not null check (char_length(title) between 3 and 150),
  description text not null,
  brand text,
  model text,
  year int,
  color text,
  size text,
  km int,
  warranty boolean not null default false,
  target_amount numeric(14,2) not null check (target_amount > 0),
  ticket_price numeric(14,2) not null check (ticket_price > 0),
  total_tickets int not null check (total_tickets > 0),
  tickets_sold int not null default 0 check (tickets_sold >= 0 and tickets_sold <= total_tickets),
  delivery_method text not null default 'cargo' check (delivery_method in ('cargo', 'pickup')),
  delivery_address text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'rejected', 'sold_out', 'drawn', 'cancelled')),
  rejection_reason text,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  drawn_at timestamptz
);
create index listings_status_idx on public.listings(status);
create index listings_seller_idx on public.listings(seller_id);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  url text not null,
  position int not null default 0
);
create index listing_images_listing_idx on public.listing_images(listing_id);

-- Satıcı, onaylandıktan sonra ilanın kritik alanlarını değiştiremesin.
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
    end if;
  end if;
  return new;
end;
$$;

create trigger protect_listing_fields
  before update on public.listings
  for each row execute function public.protect_listing_fields();

-- ---------------------------------------------------------------- orders / tickets
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  quantity int not null check (quantity > 0),
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null default 'TRY',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  payment_provider text,
  provider_reference text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index orders_user_idx on public.orders(user_id);
create index orders_listing_idx on public.orders(listing_id);

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  order_id uuid not null references public.orders(id) on delete restrict,
  ticket_number int not null,
  created_at timestamptz not null default now(),
  unique (listing_id, ticket_number)
);
create index tickets_user_idx on public.tickets(user_id);
create index tickets_listing_idx on public.tickets(listing_id);

-- ---------------------------------------------------------------- draws
create table public.draws (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null unique references public.listings(id) on delete restrict,
  winner_ticket_id uuid not null references public.tickets(id),
  winner_id uuid not null references public.profiles(id),
  drawn_by uuid references public.profiles(id),
  drawn_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade, -- null = herkese
  title text not null,
  body text not null,
  image_url text,
  is_read boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications(user_id);

create table public.push_tokens (
  user_id uuid not null references public.profiles(id) on delete cascade,
  token text not null,
  platform text,
  updated_at timestamptz not null default now(),
  primary key (user_id, token)
);

-- ---------------------------------------------------------------- audit log
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity text,
  entity_id text,
  details jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;
alter table public.orders enable row level security;
alter table public.tickets enable row level security;
alter table public.draws enable row level security;
alter table public.notifications enable row level security;
alter table public.push_tokens enable row level security;
alter table public.audit_log enable row level security;

-- profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_update_admin" on public.profiles
  for update using (public.is_admin());

-- listings: aktif olanlar herkese; kendi ilanlarım bana; admin hepsine
create policy "listings_select" on public.listings
  for select using (
    status in ('active', 'sold_out', 'drawn') or seller_id = auth.uid() or public.is_admin()
  );
create policy "listings_insert_own" on public.listings
  for insert with check (seller_id = auth.uid() and status = 'pending' and tickets_sold = 0);
create policy "listings_update_own_pending" on public.listings
  for update using (seller_id = auth.uid() and status = 'pending')
  with check (seller_id = auth.uid());
create policy "listings_update_admin" on public.listings
  for update using (public.is_admin());

-- listing_images
create policy "listing_images_select" on public.listing_images
  for select using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and (l.status in ('active', 'sold_out', 'drawn') or l.seller_id = auth.uid() or public.is_admin())
    )
  );
create policy "listing_images_write_owner" on public.listing_images
  for all using (
    exists (select 1 from public.listings l
            where l.id = listing_id and l.seller_id = auth.uid() and l.status = 'pending')
  ) with check (
    exists (select 1 from public.listings l
            where l.id = listing_id and l.seller_id = auth.uid() and l.status = 'pending')
  );
create policy "listing_images_admin" on public.listing_images
  for all using (public.is_admin()) with check (public.is_admin());

-- orders / tickets: yazma YOK (yalnızca sunucu/service role veya security definer fonksiyon)
create policy "orders_select_own_or_admin" on public.orders
  for select using (user_id = auth.uid() or public.is_admin());
create policy "tickets_select_own_or_admin" on public.tickets
  for select using (user_id = auth.uid() or public.is_admin());

-- draws: herkes sonuçları görebilir
create policy "draws_select_all" on public.draws for select using (true);

-- notifications
create policy "notifications_select" on public.notifications
  for select using (user_id is null or user_id = auth.uid() or public.is_admin());
create policy "notifications_update_own" on public.notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications_admin_write" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- push_tokens
create policy "push_tokens_own" on public.push_tokens
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- audit_log: sadece admin okur; yazım fonksiyonlarla
create policy "audit_log_admin_select" on public.audit_log
  for select using (public.is_admin());

-- ---------------------------------------------------------------- admin fonksiyonları
create or replace function public.admin_review_listing(
  p_listing_id uuid,
  p_approve boolean,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'yetkisiz';
  end if;

  update public.listings
     set status = case when p_approve then 'active' else 'rejected' end,
         approved_at = case when p_approve then now() else null end,
         rejection_reason = case when p_approve then null else p_reason end
   where id = p_listing_id and status = 'pending';

  if not found then
    raise exception 'ilan bulunamadı veya beklemede değil';
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, details)
  values (auth.uid(),
          case when p_approve then 'listing_approved' else 'listing_rejected' end,
          'listing', p_listing_id::text, jsonb_build_object('reason', p_reason));
end;
$$;

-- Çekilişi sunucuda, veritabanı rastgeleliğiyle yapar. Sadece admin.
-- Biletler dolduğunda (tickets_sold = total_tickets) çalışır.
create or replace function public.run_draw(p_listing_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_ticket public.tickets%rowtype;
begin
  if not public.is_admin() then
    raise exception 'yetkisiz';
  end if;

  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then
    raise exception 'ilan bulunamadı';
  end if;
  if v_listing.status not in ('active', 'sold_out') then
    raise exception 'ilan çekilişe uygun değil';
  end if;
  if v_listing.tickets_sold < v_listing.total_tickets then
    raise exception 'tüm biletler satılmadan çekiliş yapılamaz';
  end if;
  if exists (select 1 from public.draws where listing_id = p_listing_id) then
    raise exception 'çekiliş zaten yapılmış';
  end if;

  select * into v_ticket
    from public.tickets
   where listing_id = p_listing_id
   order by random()
   limit 1;

  insert into public.draws (listing_id, winner_ticket_id, winner_id, drawn_by)
  values (p_listing_id, v_ticket.id, v_ticket.user_id, auth.uid());

  update public.listings set status = 'drawn', drawn_at = now() where id = p_listing_id;

  insert into public.notifications (user_id, title, body)
  values (v_ticket.user_id, 'Tebrikler, kazandınız!', v_listing.title || ' çekilişini kazandınız.');

  insert into public.audit_log (actor_id, action, entity, entity_id, details)
  values (auth.uid(), 'draw_run', 'listing', p_listing_id::text,
          jsonb_build_object('winner_id', v_ticket.user_id, 'ticket_number', v_ticket.ticket_number));

  return v_ticket.user_id;
end;
$$;

revoke all on function public.run_draw(uuid) from public, anon;
revoke all on function public.admin_review_listing(uuid, boolean, text) from public, anon;
grant execute on function public.run_draw(uuid) to authenticated;
grant execute on function public.admin_review_listing(uuid, boolean, text) to authenticated;

-- ---------------------------------------------------------------- storage
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

create policy "listing_images_public_read" on storage.objects
  for select using (bucket_id = 'listing-images');
create policy "listing_images_upload_own_folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "listing_images_delete_own_folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-images' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------- İlk admin
-- Kendi hesabınızla kayıt olduktan sonra SQL Editor'da çalıştırın.
-- protect_profile_fields tetikleyicisi, yönetici olmayan işlemlerde rolü eski haline çevirir;
-- SQL Editor'da auth.uid() boş olduğundan tetikleyiciyi geçici kapatmak gerekir:
-- alter table public.profiles disable trigger protect_profile_fields;
-- update public.profiles set role = 'admin', is_active = true where lower(email) = lower('SIZIN_EPOSTANIZ') returning email, role;
-- alter table public.profiles enable trigger protect_profile_fields;
