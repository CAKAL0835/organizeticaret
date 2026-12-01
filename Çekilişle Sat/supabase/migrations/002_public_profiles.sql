-- İlan sahibinin adı/avatarı herkese görünsün; e-posta, telefon, adres gizli kalır.
create or replace view public.public_profiles as
  select id, full_name, avatar_url from public.profiles;

grant select on public.public_profiles to anon, authenticated;

-- Satıcı, henüz onaylanmamış (beklemedeki) kendi ilanını silebilsin.
create policy "listings_delete_own_pending" on public.listings
  for delete using (seller_id = auth.uid() and status = 'pending');
