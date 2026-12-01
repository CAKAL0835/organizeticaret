-- 011: Otomatik ve kanıtlanabilir adil çekiliş, süre dolumu, satıcı ödemesi ve iade listeleri.
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın (tekrar çalıştırmak zararsızdır). 006-010 önce çalışmış olmalı.
-- Zamanlayıcıyı kurmak için bundan sonra 012_schedule_jobs.sql dosyasını çalıştırın.
--
-- ADİL ÇEKİLİŞ YÖNTEMİ
--  1) İlan onaylanınca sistem gizli bir "tohum" üretir; yalnızca SHA-256 özeti (mühür) herkese açık yazılır (listings.seed_hash).
--  2) Tüm biletler satılınca çekiliş zamanı belirlenir (draw_at, varsayılan 24 saat sonra).
--  3) Zaman gelince, halka açık bağımsız rastgelelik kaynağı drand'ın o andan sonraki ilk turu alınır (kimse önceden bilemez).
--  4) Kazanan bilet = (SHA-256(tohum ':' drand_rastgeleliği ':' ilan_no) ilk 15 hane) mod bilet_sayısı + 1.
--  Tohum çekiliş sonrası açıklanır; herkes uygulamada aynı hesabı yapıp sonucu doğrulayabilir.

-- ---------------------------------------------------------------- 1) Ayarlar
insert into public.app_settings (key, value) values ('draw_delay_hours', '24') on conflict (key) do nothing;

-- ---------------------------------------------------------------- 2) İlan sütunları
alter table public.listings add column if not exists seed_hash text;
alter table public.listings add column if not exists draw_at timestamptz;
alter table public.listings add column if not exists announced_at timestamptz;
create index if not exists listings_draw_at_idx on public.listings (draw_at) where draw_at is not null;

-- Gizli tohumlar: istemciler (anon/authenticated) hiçbir şekilde okuyamaz.
create table if not exists public.draw_secrets (
  listing_id uuid primary key references public.listings(id) on delete cascade,
  seed text not null,
  created_at timestamptz not null default now()
);
alter table public.draw_secrets enable row level security;
revoke all on public.draw_secrets from anon, authenticated;

-- İlan yayına alınınca (status = active) tohum üretilir ve mühürlenir.
create or replace function public.commit_draw_seed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_seed text;
begin
  if new.status = 'active' and new.seed_hash is null then
    v_seed := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
    new.seed_hash := encode(sha256(convert_to(v_seed, 'utf8')), 'hex');
    insert into public.draw_secrets (listing_id, seed) values (new.id, v_seed) on conflict (listing_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists commit_draw_seed on public.listings;
create trigger commit_draw_seed
  before update of status on public.listings
  for each row execute function public.commit_draw_seed();

-- Yayında olan mevcut ilanlar da mühürlenir.
update public.listings set status = status where status in ('active', 'sold_out') and seed_hash is null;

-- Kazanan duyurusu onayı (bilet alırken işaretlenir; en son onay anı)
alter table public.profiles add column if not exists winner_consent_at timestamptz;

-- ---------------------------------------------------------------- 3) Çekiliş kanıt sütunları
alter table public.draws add column if not exists seed text;
alter table public.draws add column if not exists seed_hash text;
alter table public.draws add column if not exists drand_chain text;
alter table public.draws add column if not exists drand_round bigint;
alter table public.draws add column if not exists drand_randomness text;
alter table public.draws add column if not exists ticket_count int;
alter table public.draws add column if not exists winning_ticket_number int;

-- ---------------------------------------------------------------- 4) Satıcı ödemesi ve iade kayıtları
create table if not exists public.payouts (
  listing_id uuid primary key references public.listings(id) on delete restrict,
  seller_id uuid not null references public.profiles(id) on delete restrict,
  gross_usd numeric(14,2) not null,
  commission_percent numeric(5,2) not null,
  commission_usd numeric(14,2) not null,
  net_usd numeric(14,2) not null,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  note text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payouts_seller_idx on public.payouts (seller_id);
alter table public.payouts enable row level security;
drop policy if exists "payouts_select_own_or_admin" on public.payouts;
create policy "payouts_select_own_or_admin" on public.payouts for select using (seller_id = auth.uid() or public.is_admin());

create table if not exists public.refund_requests (
  order_id uuid primary key references public.orders(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  user_id uuid not null references public.profiles(id) on delete restrict,
  amount_usd numeric(14,2) not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'done')),
  note text,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists refund_requests_listing_idx on public.refund_requests (listing_id);
create index if not exists refund_requests_user_idx on public.refund_requests (user_id);
alter table public.refund_requests enable row level security;
drop policy if exists "refund_requests_select_own_or_admin" on public.refund_requests;
create policy "refund_requests_select_own_or_admin" on public.refund_requests for select using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------- 5) Biletler tükenince çekiliş zamanı belirlenir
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

  update public.listings
     set tickets_sold = tickets_sold + v_order.quantity,
         status = case when tickets_sold + v_order.quantity >= total_tickets then 'sold_out' else status end,
         draw_at = case when tickets_sold + v_order.quantity >= total_tickets then now() + make_interval(hours => v_delay) else draw_at end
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

-- ---------------------------------------------------------------- 6) Çekilişi kaydet (yalnızca sunucu; auto-draw fonksiyonu çağırır)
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

  -- Satıcıya ödenecek tutar (ödemeyi yönetici yapar)
  select coalesce(sum(amount), 0) into v_gross from public.orders where listing_id = p_listing_id and status = 'paid';
  select case when value ~ '^[0-9]{1,3}([.][0-9]{1,2})?$' then value::numeric end into v_pct from public.app_settings where key = 'commission_percent';
  v_pct := least(greatest(coalesce(v_pct, 15), 0), 100);
  insert into public.payouts (listing_id, seller_id, gross_usd, commission_percent, commission_usd, net_usd)
  values (p_listing_id, v_listing.seller_id, v_gross, v_pct, round(v_gross * v_pct / 100, 2), v_gross - round(v_gross * v_pct / 100, 2))
  on conflict (listing_id) do nothing;

  -- Bildirimler
  select coalesce(nullif(trim(full_name), ''), 'Kullanıcı') into v_name from public.profiles where id = v_ticket.user_id;
  insert into public.notifications (user_id, title, body)
  values (v_ticket.user_id, 'Tebrikler, kazandınız!', v_listing.title || ' çekilişini kazandınız. Kazanan bilet #' || v_ticket.ticket_number || '.');
  insert into public.notifications (user_id, title, body)
  values (v_listing.seller_id, 'Çekilişiniz tamamlandı', v_listing.title || ' çekilişi yapıldı. Kazanan bilet #' || v_ticket.ticket_number || '. Satış tutarınızın ödemesi için sizinle iletişime geçilecektir.');
  -- Herkese otomatik duyuru (user_id boş = tüm kullanıcılar). Kazananın adı, bilet alırken verilen onayla duyurulur.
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

-- Elle çekiliş artık yok (kanıtlanabilir adil tek yol otomatik çekiliştir). Yönetici yalnızca çekiliş zamanını öne çekebilir.
revoke execute on function public.run_draw(uuid) from authenticated;

create or replace function public.admin_start_draw_now(p_listing_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'yetkisiz'; end if;
  update public.listings set draw_at = now()
   where id = p_listing_id and status in ('active', 'sold_out') and tickets_sold >= total_tickets;
  if not found then raise exception 'ilan çekilişe uygun değil (tüm biletler satılmamış olabilir)'; end if;
  insert into public.audit_log (actor_id, action, entity, entity_id) values (auth.uid(), 'draw_start_now', 'listing', p_listing_id::text);
end;
$$;
revoke all on function public.admin_start_draw_now(uuid) from public, anon;
grant execute on function public.admin_start_draw_now(uuid) to authenticated;

-- ---------------------------------------------------------------- 7) Yaşam döngüsü: duyuru ve süre dolumu (zamanlayıcı 5 dakikada bir çağırır)
create or replace function public.process_listing_lifecycle()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  -- Biletler tükendi: çekiliş saatini herkese duyur
  for r in select id, title, seller_id, draw_at from public.listings where status = 'sold_out' and announced_at is null loop
    update public.listings set announced_at = now() where id = r.id;
    insert into public.notifications (user_id, title, body)
    select distinct t.user_id, 'Biletler tükendi: çekiliş yaklaşıyor',
           r.title || ' çekilişinin tüm biletleri satıldı. Çekiliş ' || to_char(r.draw_at at time zone 'UTC', 'DD.MM.YYYY HH24:MI') ||
           ' (UTC) saatinde canlı yapılacak; uygulamadan izleyebilirsiniz.'
      from public.tickets t where t.listing_id = r.id;
    insert into public.notifications (user_id, title, body)
    values (r.seller_id, 'Biletleriniz tükendi', r.title || ' için tüm biletler satıldı. Çekiliş ' || to_char(r.draw_at at time zone 'UTC', 'DD.MM.YYYY HH24:MI') || ' (UTC) saatinde otomatik yapılacak.');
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

-- ---------------------------------------------------------------- 8) Yönetici: ödeme ve iade işaretleme
create or replace function public.admin_mark_payout_paid(p_listing_id uuid, p_note text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'yetkisiz'; end if;
  update public.payouts set status = 'paid', paid_at = now(), note = nullif(trim(coalesce(p_note, '')), '') where listing_id = p_listing_id and status = 'pending';
  if not found then raise exception 'bekleyen ödeme bulunamadı'; end if;
  insert into public.audit_log (actor_id, action, entity, entity_id) values (auth.uid(), 'payout_paid', 'listing', p_listing_id::text);
  insert into public.notifications (user_id, title, body)
  select seller_id, 'Ödemeniz yapıldı', 'Çekiliş satış tutarınızın ödemesi yapıldı.' from public.payouts where listing_id = p_listing_id;
end;
$$;
revoke all on function public.admin_mark_payout_paid(uuid, text) from public, anon;
grant execute on function public.admin_mark_payout_paid(uuid, text) to authenticated;

create or replace function public.admin_mark_refund_done(p_order_id uuid, p_note text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'yetkisiz'; end if;
  update public.refund_requests set status = 'done', done_at = now(), note = nullif(trim(coalesce(p_note, '')), '') where order_id = p_order_id and status = 'open';
  if not found then raise exception 'açık iade kaydı bulunamadı'; end if;
  update public.orders set status = 'refunded' where id = p_order_id;
  insert into public.audit_log (actor_id, action, entity, entity_id) values (auth.uid(), 'refund_done', 'orders', p_order_id::text);
  insert into public.notifications (user_id, title, body)
  select user_id, 'İadeniz yapıldı', 'Ödemeniz iade edildi; bankanıza yansıması birkaç iş günü sürebilir.' from public.refund_requests where order_id = p_order_id;
end;
$$;
revoke all on function public.admin_mark_refund_done(uuid, text) from public, anon;
grant execute on function public.admin_mark_refund_done(uuid, text) to authenticated;
