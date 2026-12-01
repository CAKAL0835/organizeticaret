-- 007: Bilet sınırlarını kaldırır, ana sayfa içeriği/komisyon ayarlarını ve ana sayfa slider tablosunu ekler.
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın (tekrar çalıştırmak zararsızdır). 006 önce çalışmış olmalı.

-- 1) Bir ilandaki toplam bilet üst sınırı 1 milyondan 10 milyona çıkar.
alter table public.listings drop constraint if exists listings_total_tickets_max;
alter table public.listings add constraint listings_total_tickets_max check (total_tickets <= 10000000);

-- 2) Tek siparişte bilet sınırı: yönetim panelindeki değer (varsayılan 10 milyon); 1..10.000.000 arasına sıkıştırılır.
update public.app_settings set value = '10000000' where key = 'max_tickets_per_order' and value = '100';

create or replace function public.create_order(p_listing_id uuid, p_quantity int)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_order_id uuid;
  v_max int;
  v_maint text;
begin
  if auth.uid() is null then
    raise exception 'giriş yapmalısınız';
  end if;
  if not exists (select 1 from public.profiles where id = auth.uid() and is_active) then
    raise exception 'hesabınız askıya alınmış';
  end if;

  select value into v_maint from public.app_settings where key = 'maintenance_mode';
  if coalesce(v_maint, '0') = '1' then
    raise exception '%', coalesce(nullif((select value from public.app_settings where key = 'maintenance_message'), ''), 'Uygulama bakımda');
  end if;

  select case when value ~ '^[0-9]{1,8}$' then value::int end into v_max
    from public.app_settings where key = 'max_tickets_per_order';
  v_max := least(greatest(coalesce(v_max, 10000000), 1), 10000000);

  if p_quantity is null or p_quantity < 1 or p_quantity > v_max then
    raise exception 'bilet adedi 1 ile % arasında olmalı', v_max;
  end if;

  select * into v_listing from public.listings where id = p_listing_id;
  if not found or v_listing.status <> 'active' then
    raise exception 'bu çekiliş şu an bilet satışına açık değil';
  end if;
  if v_listing.seller_id = auth.uid() then
    raise exception 'kendi ilanınızdan bilet alamazsınız';
  end if;
  if v_listing.total_tickets - v_listing.tickets_sold < p_quantity then
    raise exception 'yeterli bilet kalmadı';
  end if;

  insert into public.orders (user_id, listing_id, quantity, amount)
  values (auth.uid(), p_listing_id, p_quantity, v_listing.ticket_price * p_quantity)
  returning id into v_order_id;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(uuid, int) from public, anon;
grant execute on function public.create_order(uuid, int) to authenticated;

-- 3) Yeni ayarlar: komisyon oranı ve duyurusu, ana sayfa görselleri (adres olarak girilir; boş = varsayılan görsel).
insert into public.app_settings (key, value) values
  ('commission_percent', '15'),
  ('commission_notice', 'Çekilişi gerçekleştirilen her ürünün bedelinden %{percent} oranında komisyon, Çekilişle Sat Organize Ticaret A.Ş. tarafından kesilir; kalan bedel ürün sahibine (ilan sahibine) teslim edilir.'),
  ('home_banner_image_url', ''),
  ('home_logo_url', '')
on conflict (key) do nothing;

-- 4) Ana sayfa slider'ı (en fazla 10 etkin kayıt gösterilir; 5 saniyede bir döner).
create table if not exists public.home_slides (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  body text not null default '',
  image_url text not null default '',
  link_url text not null default '',
  position int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists home_slides_position_idx on public.home_slides (position);

alter table public.home_slides enable row level security;

drop policy if exists "home_slides_select_active" on public.home_slides;
create policy "home_slides_select_active" on public.home_slides for select using (is_active or public.is_admin());

drop policy if exists "home_slides_insert_admin" on public.home_slides;
create policy "home_slides_insert_admin" on public.home_slides for insert with check (public.is_admin());

drop policy if exists "home_slides_update_admin" on public.home_slides;
create policy "home_slides_update_admin" on public.home_slides for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "home_slides_delete_admin" on public.home_slides;
create policy "home_slides_delete_admin" on public.home_slides for delete using (public.is_admin());
