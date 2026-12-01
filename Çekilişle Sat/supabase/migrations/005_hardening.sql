-- 005: güvenlik sertleştirme, performans ve veri bütünlüğü (tam inceleme sonrası)
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın (tekrar çalıştırmak zararsızdır).

-- ---------------------------------------------------------------- 1) Tetikleyici fonksiyonları API'den çağrılamasın
-- Tetikleyiciler EXECUTE yetkisi gerektirmeden çalışır; /rest/v1/rpc/... üzerinden çağrılmaları engellenir.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.protect_profile_fields() from public, anon, authenticated;
revoke all on function public.protect_listing_fields() from public, anon, authenticated;

-- ---------------------------------------------------------------- 2) Profilde e-posta kimlik sahteciliği
-- Yönetici ekleme ekranı profiles.email ile kullanıcı bulur; kullanıcı kendi profilindeki e-postayı değiştiremesin.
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
    new.email := old.email;
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------- 3) Bildirimde yalnızca "okundu" değişebilsin
create or replace function public.protect_notification_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.user_id := old.user_id;
    new.title := old.title;
    new.body := old.body;
    new.image_url := old.image_url;
    new.created_by := old.created_by;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;
revoke all on function public.protect_notification_fields() from public, anon, authenticated;

drop trigger if exists protect_notification_fields on public.notifications;
create trigger protect_notification_fields
  before update on public.notifications
  for each row execute function public.protect_notification_fields();

-- ---------------------------------------------------------------- 4) Askıya alınan hesap işlem yapamasın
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
  if not exists (select 1 from public.profiles where id = auth.uid() and is_active) then
    raise exception 'hesabınız askıya alınmış';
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

-- ---------------------------------------------------------------- 5) RLS: auth.uid() her satırda yeniden hesaplanmasın
-- ((select auth.uid()) bir kez hesaplanır) ve ilan eklemede aktif hesap şartı.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = (select auth.uid()) or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "listings_select" on public.listings;
create policy "listings_select" on public.listings
  for select using (
    status in ('active', 'sold_out', 'drawn') or seller_id = (select auth.uid()) or public.is_admin()
  );

drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own" on public.listings
  for insert with check (
    seller_id = (select auth.uid()) and status = 'pending' and tickets_sold = 0
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_active)
  );

drop policy if exists "listings_update_own_pending" on public.listings;
create policy "listings_update_own_pending" on public.listings
  for update using (seller_id = (select auth.uid()) and status = 'pending')
  with check (seller_id = (select auth.uid()));

drop policy if exists "listings_delete_own_pending" on public.listings;
create policy "listings_delete_own_pending" on public.listings
  for delete using (seller_id = (select auth.uid()) and status = 'pending');

drop policy if exists "listing_images_select" on public.listing_images;
create policy "listing_images_select" on public.listing_images
  for select using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and (l.status in ('active', 'sold_out', 'drawn') or l.seller_id = (select auth.uid()) or public.is_admin())
    )
  );

drop policy if exists "listing_images_write_owner" on public.listing_images;
create policy "listing_images_write_owner" on public.listing_images
  for all using (
    exists (select 1 from public.listings l
            where l.id = listing_id and l.seller_id = (select auth.uid()) and l.status = 'pending')
  ) with check (
    exists (select 1 from public.listings l
            where l.id = listing_id and l.seller_id = (select auth.uid()) and l.status = 'pending')
  );

drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin" on public.orders
  for select using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "tickets_select_own_or_admin" on public.tickets;
create policy "tickets_select_own_or_admin" on public.tickets
  for select using (user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "notifications_select" on public.notifications;
create policy "notifications_select" on public.notifications
  for select using (user_id is null or user_id = (select auth.uid()) or public.is_admin());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "push_tokens_own" on public.push_tokens;
create policy "push_tokens_own" on public.push_tokens
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "notification_reads_own" on public.notification_reads;
create policy "notification_reads_own" on public.notification_reads
  for all using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- 6) Yabancı anahtarlara indeks
create index if not exists audit_log_actor_idx on public.audit_log (actor_id);
create index if not exists draws_drawn_by_idx on public.draws (drawn_by);
create index if not exists draws_winner_idx on public.draws (winner_id);
create index if not exists draws_winner_ticket_idx on public.draws (winner_ticket_id);
create index if not exists notification_reads_notification_idx on public.notification_reads (notification_id);
create index if not exists notifications_created_by_idx on public.notifications (created_by);
create index if not exists profiles_referred_by_idx on public.profiles (referred_by);
create index if not exists tickets_order_idx on public.tickets (order_id);

-- ---------------------------------------------------------------- 7) Depolama: boyut ve tür sınırı
update storage.buckets
   set file_size_limit = 5242880, -- 5 MB
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'listing-images';

-- ---------------------------------------------------------------- 8) Anonim kullanıcı isim listesine erişemesin
-- Uygulama yalnızca giriş yapmış kullanıcıyla çalışır; public_profiles'i anon rolü okumasın.
revoke select on public.public_profiles from anon;

-- ---------------------------------------------------------------- 9) Veri bütünlüğü
alter table public.listings drop constraint if exists listings_total_tickets_max;
alter table public.listings add constraint listings_total_tickets_max check (total_tickets <= 1000000);
