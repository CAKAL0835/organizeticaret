-- Sipariş oluşturma (kullanıcı) ve ödeme sonrası bilet verme (yalnızca sunucu).

-- Kullanıcı bilet siparişi başlatır. Tutarı sunucu hesaplar.
create or replace function public.create_order(p_listing_id uuid, p_quantity int)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_order_id uuid;
begin
  if auth.uid() is null then
    raise exception 'giriş yapmalısınız';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 100 then
    raise exception 'bilet adedi 1 ile 100 arasında olmalı';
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

-- Ödeme sağlayıcısı başarılı ödemeyi bildirince SUNUCU (service role) çağırır.
-- Biletleri çakışmasız numaralandırarak verir.
create or replace function public.fulfill_order(
  p_order_id uuid,
  p_provider text,
  p_reference text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_listing public.listings%rowtype;
  i int;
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

  for i in 1..v_order.quantity loop
    insert into public.tickets (listing_id, user_id, order_id, ticket_number)
    values (v_order.listing_id, v_order.user_id, p_order_id, v_listing.tickets_sold + i);
  end loop;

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

-- Herkese gönderilen (user_id boş) bildirimlerin kullanıcı bazında okundu bilgisi.
create table public.notification_reads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  notification_id uuid not null references public.notifications(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, notification_id)
);
alter table public.notification_reads enable row level security;
create policy "notification_reads_own" on public.notification_reads
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
