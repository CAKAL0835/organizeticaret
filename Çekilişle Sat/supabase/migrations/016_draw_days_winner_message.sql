-- 016: Satıcının seçtiği "biletler tükendikten kaç gün sonra" + sabit çekiliş saati, ve yönetimden düzenlenebilir kazanan mesajı.
-- ÖNCE 014 ve 015 çalıştırılmış olmalı. Tekrar çalıştırmak zararsızdır.
--
-- Otomatik modda: tüm biletler satıldığı an sayaç başlar; çekiliş, satıcının seçtiği gün (5–30) saat draw_hour'da
-- (varsayılan 14:00, draw_timezone saatiyle, varsayılan Türkiye) sistem tarafından otomatik yapılır.
-- Gün seçilmemiş eski ilanlarda önceki kural (draw_delay_hours) geçerlidir.

alter table public.listings add column if not exists draw_delay_days int;
alter table public.listings drop constraint if exists listings_draw_delay_days_check;
alter table public.listings add constraint listings_draw_delay_days_check check (draw_delay_days is null or draw_delay_days between 0 and 365);

insert into public.app_settings (key, value) values
  ('draw_hour', '14'),
  ('draw_timezone', 'Europe/Istanbul'),
  ('draw_days_min', '5'),
  ('draw_days_max', '30'),
  ('listing_expiry_days', '90'),
  ('winner_title', 'Tebrikler, kazandınız!'),
  ('winner_message', '{urun} çekilişini kazandınız, sizi tebrik ediyoruz! Kazanan bilet #{bilet}. Ürününüzü teslim almanızla ilgili sizinle iletişime geçilecektir. Lütfen profil sayfanızdaki iletişim bilgilerinizin güncel olduğundan emin olun.')
on conflict (key) do nothing;

-- ---------------------------------------------------------------- Çekiliş zamanı hesabı
create or replace function public.compute_draw_at(p_delay_days int)
returns timestamptz
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_tz text;
  v_hour int;
  v_delay int;
begin
  select coalesce(nullif(trim(value), ''), 'Europe/Istanbul') into v_tz from public.app_settings where key = 'draw_timezone';
  v_tz := coalesce(v_tz, 'Europe/Istanbul');
  if not exists (select 1 from pg_timezone_names where name = v_tz) then v_tz := 'Europe/Istanbul'; end if;
  select case when value ~ '^[0-9]{1,2}$' then value::int end into v_hour from public.app_settings where key = 'draw_hour';
  v_hour := least(greatest(coalesce(v_hour, 14), 0), 23);

  if p_delay_days is not null then
    -- Seçilen gün, yerel saatle draw_hour:00
    return (((now() at time zone v_tz)::date + p_delay_days) + make_time(v_hour, 0, 0)) at time zone v_tz;
  end if;
  select case when value ~ '^[0-9]{1,3}$' then value::int end into v_delay from public.app_settings where key = 'draw_delay_hours';
  return now() + make_interval(hours => least(greatest(coalesce(v_delay, 24), 0), 720));
end;
$$;
revoke all on function public.compute_draw_at(int) from public, anon, authenticated;

-- ---------------------------------------------------------------- Ödeme onayı (014'tekinin yerine)
create or replace function public.fulfill_order(p_order_id uuid, p_provider text, p_reference text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_listing public.listings%rowtype;
  v_auto boolean;
  v_sold_out boolean;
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

  select coalesce((select value from public.app_settings where key = 'draw_auto'), '1') <> '0' into v_auto;
  v_sold_out := v_listing.tickets_sold + v_order.quantity >= v_listing.total_tickets;

  update public.listings
     set tickets_sold = tickets_sold + v_order.quantity,
         status = case when v_sold_out then 'sold_out' else status end,
         draw_at = case when v_sold_out then (case when v_auto then public.compute_draw_at(v_listing.draw_delay_days) else null end)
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

-- ---------------------------------------------------------------- Çekilişi kaydet (011'dekinin yerine; kazanan mesajı ayardan)
create or replace function public.record_draw(p_listing_id uuid, p_round bigint, p_randomness text, p_chain text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_seed text;
  v_n int;
  v_digest text;
  v_idx bigint;
  v_ticket public.tickets%rowtype;
  v_gross numeric(14,2);
  v_pct numeric(5,2);
  v_draw uuid;
  v_name text;
  v_wtitle text;
  v_wbody text;
begin
  select * into v_listing from public.listings where id = p_listing_id for update;
  if not found then raise exception 'ilan bulunamadı'; end if;
  if v_listing.status not in ('active', 'sold_out') then raise exception 'ilan çekilişe uygun değil'; end if;
  if v_listing.tickets_sold < v_listing.total_tickets then raise exception 'tüm biletler satılmadan çekiliş yapılamaz'; end if;
  if v_listing.draw_at is null or v_listing.draw_at > now() then raise exception 'çekiliş zamanı henüz gelmedi'; end if;
  if exists (select 1 from public.draws where listing_id = p_listing_id) then raise exception 'çekiliş zaten yapılmış'; end if;
  if p_randomness is null or p_randomness !~ '^[0-9a-f]{64}$' then raise exception 'geçersiz rastgelelik değeri'; end if;

  select seed into v_seed from public.draw_secrets where listing_id = p_listing_id;
  if v_seed is null or encode(sha256(convert_to(v_seed, 'utf8')), 'hex') <> v_listing.seed_hash then
    raise exception 'tohum mührü doğrulanamadı';
  end if;

  v_n := v_listing.total_tickets;
  v_digest := encode(sha256(convert_to(v_seed || ':' || p_randomness || ':' || p_listing_id::text, 'utf8')), 'hex');
  v_idx := (('x' || substr(v_digest, 1, 15))::bit(60)::bigint) % v_n;

  select * into v_ticket from public.tickets where listing_id = p_listing_id and ticket_number = v_idx + 1;
  if not found then raise exception 'kazanan bilet bulunamadı (bilet numaraları eksik)'; end if;

  insert into public.draws (listing_id, winner_ticket_id, winner_id, drawn_by, seed, seed_hash, drand_chain, drand_round, drand_randomness, ticket_count, winning_ticket_number)
  values (p_listing_id, v_ticket.id, v_ticket.user_id, null, v_seed, v_listing.seed_hash, p_chain, p_round, p_randomness, v_n, v_ticket.ticket_number)
  returning id into v_draw;

  update public.listings set status = 'drawn', drawn_at = now() where id = p_listing_id;

  select coalesce(sum(amount), 0) into v_gross from public.orders where listing_id = p_listing_id and status = 'paid';
  select case when value ~ '^[0-9]{1,3}([.][0-9]{1,2})?$' then value::numeric end into v_pct from public.app_settings where key = 'commission_percent';
  v_pct := least(greatest(coalesce(v_pct, 15), 0), 100);
  insert into public.payouts (listing_id, seller_id, gross_usd, commission_percent, commission_usd, net_usd)
  values (p_listing_id, v_listing.seller_id, v_gross, v_pct, round(v_gross * v_pct / 100, 2), v_gross - round(v_gross * v_pct / 100, 2))
  on conflict (listing_id) do nothing;

  -- Kazanana mesaj (yönetim panelinden düzenlenir; {urun} ve {bilet} otomatik doldurulur)
  select nullif(trim(value), '') into v_wtitle from public.app_settings where key = 'winner_title';
  select nullif(trim(value), '') into v_wbody from public.app_settings where key = 'winner_message';
  v_wtitle := coalesce(v_wtitle, 'Tebrikler, kazandınız!');
  v_wbody := coalesce(v_wbody, '{urun} çekilişini kazandınız. Kazanan bilet #{bilet}. Ürününüzün teslimi için sizinle iletişime geçilecektir.');
  v_wbody := replace(replace(v_wbody, '{urun}', v_listing.title), '{bilet}', v_ticket.ticket_number::text);
  insert into public.notifications (user_id, title, body) values (v_ticket.user_id, v_wtitle, v_wbody);

  insert into public.notifications (user_id, title, body)
  values (v_listing.seller_id, 'Çekilişiniz tamamlandı', v_listing.title || ' çekilişi yapıldı. Kazanan bilet #' || v_ticket.ticket_number || '. Satış tutarınızın ödemesi için sizinle iletişime geçilecektir.');
  -- Herkese otomatik duyuru (user_id boş = tüm kullanıcılar)
  select coalesce(nullif(trim(full_name), ''), 'Kullanıcı') into v_name from public.profiles where id = v_ticket.user_id;
  insert into public.notifications (user_id, title, body)
  values (null, 'Çekiliş sonuçlandı', v_listing.title || ' çekilişini ' || v_name || ' kazandı. Kazanan bilet #' || v_ticket.ticket_number || '. Sonucu uygulamadan izleyip doğrulayabilirsiniz.');

  insert into public.audit_log (actor_id, action, entity, entity_id, details)
  values (null, 'draw_run', 'listing', p_listing_id::text,
          jsonb_build_object('winner_id', v_ticket.user_id, 'ticket_number', v_ticket.ticket_number, 'drand_round', p_round, 'automatic', true));
  return v_draw;
end;
$$;
revoke all on function public.record_draw(uuid, bigint, text, text) from public, anon, authenticated;
grant execute on function public.record_draw(uuid, bigint, text, text) to service_role;
