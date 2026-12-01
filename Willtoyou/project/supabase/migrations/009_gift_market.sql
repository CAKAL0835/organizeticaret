-- WillToYou 009: hediye marketi
-- Ürün kataloğu (yönetici yönetir), kullanıcının seçtiği hediyeler (kişiye bağlı) ve yönetici sipariş görünümü.
-- Ödeme ve tedarikçi bağlantısı bu sürümde YOKTUR: seçimler "selected" durumunda kalır; durum makinesi ve
-- yönetici görünümü ödeme açıldığında kullanılmak üzere hazırdır.

-- ───────────── Ürünler ─────────────
create table if not exists public.gift_products (
  id uuid primary key default gen_random_uuid(),
  titles jsonb not null default '{}'::jsonb,
  descriptions jsonb not null default '{}'::jsonb,
  category text not null default 'other' check (category in ('flowers', 'sweets', 'keepsake', 'personalized', 'experience', 'other')),
  price_cents integer not null check (price_cents >= 0 and price_cents <= 100000000),
  currency text not null default 'TRY' check (char_length(currency) = 3),
  image_url text not null default '' check (char_length(image_url) <= 600),
  supplier_name text not null default '' check (char_length(supplier_name) <= 120),
  supplier_url text not null default '' check (char_length(supplier_url) <= 600),
  needs_design boolean not null default false,
  is_active boolean not null default true,
  is_sample boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.gift_products enable row level security;

drop policy if exists "gift_products_read" on public.gift_products;
create policy "gift_products_read" on public.gift_products for select to authenticated using (is_active or public.is_admin());
drop policy if exists "gift_products_admin_insert" on public.gift_products;
create policy "gift_products_admin_insert" on public.gift_products for insert to authenticated with check (public.is_admin());
drop policy if exists "gift_products_admin_update" on public.gift_products;
create policy "gift_products_admin_update" on public.gift_products for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "gift_products_admin_delete" on public.gift_products;
create policy "gift_products_admin_delete" on public.gift_products for delete to authenticated using (public.is_admin());

-- ───────────── Kullanıcının seçtiği hediyeler ─────────────
create table if not exists public.gift_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  product_id uuid not null references public.gift_products(id) on delete restrict,
  quantity integer not null default 1 check (quantity between 1 and 10),
  gift_note text not null default '' check (char_length(gift_note) <= 500),
  delivery_mode text not null default 'on_death' check (delivery_mode in ('on_death', 'on_date')),
  send_month integer check (send_month between 1 and 12),
  send_day integer check (send_day between 1 and 31),
  ship_to text not null default '' check (char_length(ship_to) <= 500),
  unit_price_cents integer not null default 0,
  currency text not null default 'TRY',
  status text not null default 'selected' check (status in ('selected', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (delivery_mode = 'on_death' or (send_month is not null and send_day is not null))
);
create index if not exists gift_orders_user_idx on public.gift_orders (user_id);
create index if not exists gift_orders_status_idx on public.gift_orders (status, created_at desc);
alter table public.gift_orders enable row level security;

-- Fiyat, durum ve sahiplik istemciden belirlenemez; ürün yayında olmalı; kullanıcı başına en çok 50 seçim.
create or replace function public.gift_orders_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  prod public.gift_products%rowtype;
begin
  if tg_op = 'INSERT' then
    select * into prod from public.gift_products where id = new.product_id;
    if not found or not prod.is_active then
      raise exception 'product unavailable';
    end if;
    if not exists (select 1 from public.contacts c where c.id = new.contact_id and c.user_id = new.user_id) then
      raise exception 'invalid contact';
    end if;
    if (select count(*) from public.gift_orders where user_id = new.user_id and status = 'selected') >= 50 then
      raise exception 'too many gifts selected';
    end if;
    new.unit_price_cents := prod.price_cents;
    new.currency := prod.currency;
    new.status := 'selected';
  else
    new.updated_at := now();
    if auth.uid() is not null and not public.is_admin() then
      if old.status <> 'selected' then
        raise exception 'order is locked';
      end if;
      new.user_id := old.user_id;
      new.product_id := old.product_id;
      new.unit_price_cents := old.unit_price_cents;
      new.currency := old.currency;
      new.status := old.status;
      if new.contact_id <> old.contact_id and not exists (select 1 from public.contacts c where c.id = new.contact_id and c.user_id = old.user_id) then
        raise exception 'invalid contact';
      end if;
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.gift_orders_guard() from public, anon, authenticated;

drop trigger if exists gift_orders_guard_trg on public.gift_orders;
create trigger gift_orders_guard_trg before insert or update on public.gift_orders
  for each row execute function public.gift_orders_guard();

drop policy if exists "gift_orders_own_select" on public.gift_orders;
create policy "gift_orders_own_select" on public.gift_orders for select to authenticated using (user_id = auth.uid());
drop policy if exists "gift_orders_own_insert" on public.gift_orders;
create policy "gift_orders_own_insert" on public.gift_orders for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "gift_orders_own_update" on public.gift_orders;
create policy "gift_orders_own_update" on public.gift_orders for update to authenticated using (user_id = auth.uid() and status = 'selected') with check (user_id = auth.uid());
drop policy if exists "gift_orders_own_delete" on public.gift_orders;
create policy "gift_orders_own_delete" on public.gift_orders for delete to authenticated using (user_id = auth.uid() and status = 'selected');

-- ───────────── Yönetici görünümü ─────────────
create or replace function public.admin_gift_orders(p_status text default null, p_limit integer default 200)
returns table (
  id uuid,
  created_at timestamptz,
  status text,
  quantity integer,
  unit_price_cents integer,
  currency text,
  product_title text,
  owner_email text,
  owner_name text,
  owner_engine_status text,
  contact_name text,
  contact_email text,
  contact_phone text,
  ship_to text,
  gift_note text,
  delivery_mode text,
  send_month integer,
  send_day integer
)
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  return query
    select o.id, o.created_at, o.status, o.quantity, o.unit_price_cents, o.currency,
           coalesce(nullif(p.titles ->> 'tr', ''), nullif(p.titles ->> 'en', ''), ''),
           coalesce(u.email, ''), coalesce(u.full_name, ''), coalesce(u.engine_status, 'active'),
           c.name, c.email, c.phone, o.ship_to, o.gift_note, o.delivery_mode, o.send_month, o.send_day
    from public.gift_orders o
    join public.gift_products p on p.id = o.product_id
    join public.contacts c on c.id = o.contact_id
    left join public.profiles u on u.id = o.user_id
    where p_status is null or o.status = p_status
    order by o.created_at desc
    limit least(greatest(p_limit, 1), 500);
end;
$$;

create or replace function public.admin_set_gift_status(p_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  if p_status not in ('selected', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled') then
    raise exception 'invalid status';
  end if;
  update public.gift_orders set status = p_status where id = p_id;
  perform public.log_admin('set_gift_status', (select user_id from public.gift_orders where id = p_id), jsonb_build_object('order', p_id, 'status', p_status));
end;
$$;

-- ───────────── Ürün görselleri ─────────────
insert into storage.buckets (id, name, public) values ('gifts', 'gifts', true) on conflict (id) do nothing;
drop policy if exists "gifts_admin_insert" on storage.objects;
drop policy if exists "gifts_admin_update" on storage.objects;
drop policy if exists "gifts_admin_delete" on storage.objects;
create policy "gifts_admin_insert" on storage.objects for insert with check (bucket_id = 'gifts' and public.is_admin());
create policy "gifts_admin_update" on storage.objects for update using (bucket_id = 'gifts' and public.is_admin());
create policy "gifts_admin_delete" on storage.objects for delete using (bucket_id = 'gifts' and public.is_admin());

-- ───────────── Örnek ürünler (yönetici panelinden düzenlenir veya kapatılır; fiyatlar yer tutucudur) ─────────────
insert into public.gift_products (titles, descriptions, category, price_cents, currency, needs_design, is_sample, sort_order)
select * from (values
  (
    '{"tr":"Çiçek buketi","en":"Flower bouquet","de":"Blumenstrauß","fr":"Bouquet de fleurs","ru":"Букет цветов","zh":"花束","ar":"باقة ورد"}'::jsonb,
    '{"tr":"Mevsim çiçeklerinden özenle hazırlanmış buket.","en":"A carefully arranged bouquet of seasonal flowers.","de":"Ein sorgfältig gebundener Strauß aus Saisonblumen.","fr":"Un bouquet soigné de fleurs de saison.","ru":"Аккуратный букет из сезонных цветов.","zh":"精心搭配的时令鲜花花束。","ar":"باقة منسّقة بعناية من أزهار الموسم."}'::jsonb,
    'flowers', 45000, 'TRY', false, true, 10
  ),
  (
    '{"tr":"Çikolata kutusu","en":"Chocolate box","de":"Pralinenschachtel","fr":"Boîte de chocolats","ru":"Коробка шоколада","zh":"巧克力礼盒","ar":"علبة شوكولاتة"}'::jsonb,
    '{"tr":"El yapımı çikolatalardan oluşan hediye kutusu.","en":"A gift box of handmade chocolates.","de":"Geschenkbox mit handgemachten Pralinen.","fr":"Coffret cadeau de chocolats artisanaux.","ru":"Подарочная коробка шоколада ручной работы.","zh":"手工巧克力礼盒。","ar":"علبة هدايا من الشوكولاتة المصنوعة يدويًا."}'::jsonb,
    'sweets', 30000, 'TRY', false, true, 20
  ),
  (
    '{"tr":"Fotoğraf albümü","en":"Photo album","de":"Fotoalbum","fr":"Album photo","ru":"Фотоальбом","zh":"相册","ar":"ألبوم صور"}'::jsonb,
    '{"tr":"Anılarınızı yerleştirebileceğiniz şık bir albüm.","en":"An elegant album for your memories.","de":"Ein elegantes Album für Ihre Erinnerungen.","fr":"Un bel album pour vos souvenirs.","ru":"Изящный альбом для ваших воспоминаний.","zh":"用来珍藏回忆的精美相册。","ar":"ألبوم أنيق لحفظ ذكرياتك."}'::jsonb,
    'keepsake', 55000, 'TRY', false, true, 30
  ),
  (
    '{"tr":"Kişiye özel kupa","en":"Personalised mug","de":"Personalisierte Tasse","fr":"Mug personnalisé","ru":"Именная кружка","zh":"定制马克杯","ar":"كوب مخصّص"}'::jsonb,
    '{"tr":"Üzerine sizin seçtiğiniz fotoğraf veya yazı basılır (tasarım gerekir).","en":"Printed with a photo or text you choose (design required).","de":"Bedruckt mit einem Foto oder Text Ihrer Wahl (Gestaltung nötig).","fr":"Imprimé avec la photo ou le texte de votre choix (création requise).","ru":"С вашей фотографией или надписью (нужен макет).","zh":"印上您选择的照片或文字（需要设计）。","ar":"تُطبع عليه صورة أو نص من اختيارك (يتطلب تصميمًا)."}'::jsonb,
    'personalized', 35000, 'TRY', true, true, 40
  ),
  (
    '{"tr":"Anı defteri","en":"Memory notebook","de":"Notizbuch","fr":"Carnet de notes","ru":"Блокнот","zh":"笔记本","ar":"دفتر ملاحظات"}'::jsonb,
    '{"tr":"Sevdiğiniz kişinin kendi anılarını yazabileceği defter.","en":"A notebook for your loved one to write their own memories.","de":"Ein Notizbuch, in dem Ihre Liebsten eigene Erinnerungen festhalten.","fr":"Un carnet pour que vos proches notent leurs propres souvenirs.","ru":"Блокнот, в который близкий человек запишет свои воспоминания.","zh":"供亲人记录自己回忆的笔记本。","ar":"دفتر يكتب فيه من تحب ذكرياته الخاصة."}'::jsonb,
    'keepsake', 20000, 'TRY', false, true, 50
  )
) as v(titles, descriptions, category, price_cents, currency, needs_design, is_sample, sort_order)
where not exists (select 1 from public.gift_products where is_sample);
