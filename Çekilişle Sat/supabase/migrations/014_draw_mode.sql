-- 014: Çekiliş modu (otomatik / manuel) ve yöneticinin çekiliş saatine müdahalesi. 011 ve 012 önce çalışmış olmalı.
-- 013'ü de içerir (1 saat önce hatırlatma); 013 çalıştırılmadıysa yalnızca bunu çalıştırmak yeter. Tekrar çalıştırmak zararsızdır.
--
-- Otomatik mod (draw_auto = 1): biletler tükenince (hedef ciroya ulaşılınca) sistem çekiliş saatini kendisi belirler
--   (şimdi + draw_delay_hours), herkese duyurur ve o saatte insan müdahalesi olmadan çekilişi yapıp kazananı açıklar.
-- Manuel mod (draw_auto = 0): biletler tükenince çekiliş saati boş kalır; yönetici panelden tarih/saat belirler.
--   Belirlenen saatte çekilişi yine sistem aynı adil yöntemle yapar (kazananı kimse elle seçemez).
-- Her iki modda yönetici: saati değiştirebilir, çekilişi bekletebilir (saati kaldırır) veya hemen başlatabilir.

insert into public.app_settings (key, value) values ('draw_auto', '1') on conflict (key) do nothing;
insert into public.app_settings (key, value) values ('draw_delay_hours', '24') on conflict (key) do nothing;
alter table public.listings add column if not exists reminder_sent_at timestamptz;

-- ---------------------------------------------------------------- Ödeme onayı: tükenince saat yalnızca otomatik modda belirlenir
create or replace function public.fulfill_order(p_order_id uuid, p_provider text, p_reference text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_listing public.listings%rowtype;
  v_delay int;
  v_auto boolean;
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

  select case when value ~ '^[0-9]{1,3}$' then value::int end into v_delay from public.app_settings where key = 'draw_delay_hours';
  v_delay := least(greatest(coalesce(v_delay, 24), 0), 720);
  select coalesce((select value from public.app_settings where key = 'draw_auto'), '1') <> '0' into v_auto;

  update public.listings
     set tickets_sold = tickets_sold + v_order.quantity,
         status = case when tickets_sold + v_order.quantity >= total_tickets then 'sold_out' else status end,
         draw_at = case when tickets_sold + v_order.quantity >= total_tickets
                        then (case when v_auto then now() + make_interval(hours => v_delay) else null end)
                        else draw_at end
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

-- ---------------------------------------------------------------- Yönetici: çekiliş saatini belirle / değiştir / beklet
-- p_draw_at boş (null) ise çekiliş bekletilir (otomatik yapılmaz). Saat değişince bilet sahiplerine ve satıcıya bildirim gider.
create or replace function public.admin_set_draw_time(p_listing_id uuid, p_draw_at timestamptz)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_body text;
begin
  if not public.is_admin() then raise exception 'yetkisiz'; end if;
  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then raise exception 'ilan bulunamadı'; end if;
  if v_listing.status not in ('active', 'sold_out') or v_listing.tickets_sold < v_listing.total_tickets then
    raise exception 'çekiliş saati yalnızca tüm biletleri satılmış ilanlar için belirlenebilir';
  end if;
  if exists (select 1 from public.draws where listing_id = p_listing_id) then raise exception 'çekiliş zaten yapılmış'; end if;
  if p_draw_at is not null and p_draw_at < now() - interval '1 minute' then raise exception 'çekiliş saati geçmişte olamaz'; end if;
  if p_draw_at is not null and p_draw_at > now() + interval '365 days' then raise exception 'çekiliş saati en fazla 1 yıl sonrası olabilir'; end if;

  update public.listings set draw_at = p_draw_at, reminder_sent_at = null where id = p_listing_id;

  v_body := case when p_draw_at is null
    then v_listing.title || ' çekilişi kısa bir süre için bekletiliyor. Yeni çekiliş saati bildirimle duyurulacak.'
    else v_listing.title || ' çekilişi ' || to_char(p_draw_at at time zone 'UTC', 'DD.MM.YYYY HH24:MI') ||
         ' (UTC) saatinde canlı yapılacak; uygulamadan izleyebilirsiniz.' end;
  insert into public.notifications (user_id, title, body)
  select distinct t.user_id, case when p_draw_at is null then 'Çekiliş bekletiliyor' else 'Çekiliş saati belirlendi' end, v_body
    from public.tickets t where t.listing_id = p_listing_id;
  insert into public.notifications (user_id, title, body)
  values (v_listing.seller_id, case when p_draw_at is null then 'Çekiliş bekletiliyor' else 'Çekiliş saati belirlendi' end, v_body);

  insert into public.audit_log (actor_id, action, entity, entity_id, details)
  values (auth.uid(), 'draw_time_set', 'listing', p_listing_id::text, jsonb_build_object('draw_at', p_draw_at, 'previous', v_listing.draw_at));
end;
$$;
revoke all on function public.admin_set_draw_time(uuid, timestamptz) from public, anon;
grant execute on function public.admin_set_draw_time(uuid, timestamptz) to authenticated;

-- ---------------------------------------------------------------- Yaşam döngüsü (013 + manuel mod duyurusu)
create or replace function public.process_listing_lifecycle()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  v_when text;
begin
  -- Biletler tükendi (hedef ciroya ulaşıldı): çekiliş saatini herkese duyur
  for r in select id, title, seller_id, draw_at from public.listings where status = 'sold_out' and announced_at is null loop
    update public.listings set announced_at = now() where id = r.id;
    v_when := case when r.draw_at is null
      then 'Çekiliş tarihi ve saati kısa süre içinde duyurulacak.'
      else 'Çekiliş ' || to_char(r.draw_at at time zone 'UTC', 'DD.MM.YYYY HH24:MI') || ' (UTC) saatinde canlı yapılacak; uygulamadan izleyebilirsiniz.' end;
    insert into public.notifications (user_id, title, body)
    select distinct t.user_id, 'Biletler tükendi: çekiliş yaklaşıyor', r.title || ' çekilişinin tüm biletleri satıldı. ' || v_when
      from public.tickets t where t.listing_id = r.id;
    insert into public.notifications (user_id, title, body)
    values (r.seller_id, 'Biletleriniz tükendi', r.title || ' için tüm biletler satıldı. ' || v_when);
  end loop;

  -- Çekilişe 1 saatten az kaldı: bilet sahiplerine ve satıcıya hatırlatma (bir kez)
  for r in select id, title, seller_id, draw_at from public.listings
            where status = 'sold_out' and reminder_sent_at is null and draw_at is not null
              and draw_at > now() and draw_at <= now() + interval '1 hour' loop
    update public.listings set reminder_sent_at = now() where id = r.id;
    insert into public.notifications (user_id, title, body)
    select distinct t.user_id, 'Canlı çekiliş 1 saat içinde',
           r.title || ' çekilişi ' || to_char(r.draw_at at time zone 'UTC', 'HH24:MI') ||
           ' (UTC) saatinde canlı yapılacak. Biletleriniz otomatik olarak çekilişte; uygulamadan canlı izleyebilirsiniz.'
      from public.tickets t where t.listing_id = r.id;
    insert into public.notifications (user_id, title, body)
    values (r.seller_id, 'Canlı çekiliş 1 saat içinde', r.title || ' çekilişi ' || to_char(r.draw_at at time zone 'UTC', 'HH24:MI') || ' (UTC) saatinde otomatik yapılacak.');
  end loop;

  -- Süresi dolup biletleri satılmayan ilanlar kapanır; alıcılar için iade kaydı açılır
  for r in select id, title, seller_id from public.listings
            where status = 'active' and draw_date is not null and draw_date < now() and tickets_sold < total_tickets loop
    update public.listings set status = 'cancelled', rejection_reason = 'Süre doldu: bilet satışı tamamlanmadı' where id = r.id;
    insert into public.refund_requests (order_id, listing_id, user_id, amount_usd, reason)
    select o.id, o.listing_id, o.user_id, o.amount, 'İlan süresi doldu, bilet satışı tamamlanmadı'
      from public.orders o where o.listing_id = r.id and o.status = 'paid'
    on conflict (order_id) do nothing;
    insert into public.notifications (user_id, title, body)
    select distinct o.user_id, 'Çekiliş iptal edildi', r.title || ' için süre doldu ve tüm biletler satılamadı. Ödemeniz iade edilecektir.'
      from public.orders o where o.listing_id = r.id and o.status = 'paid';
    insert into public.notifications (user_id, title, body)
    values (r.seller_id, 'İlanınızın süresi doldu', r.title || ' ilanının süresi doldu ve tüm biletler satılamadı; ilan kapatıldı.');
    insert into public.audit_log (actor_id, action, entity, entity_id) values (null, 'listing_expired', 'listing', r.id::text);
  end loop;
end;
$$;
revoke all on function public.process_listing_lifecycle() from public, anon, authenticated;
grant execute on function public.process_listing_lifecycle() to service_role;
