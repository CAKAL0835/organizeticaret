-- 008: Yönetim panelinden yüklenen ana sayfa görselleri (banner, logo, slider) için depolama kovası.
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın (tekrar çalıştırmak zararsızdır).
-- Herkes görselleri görebilir; yalnızca yöneticiler yükleyebilir, değiştirebilir ve silebilir.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('app-content', 'app-content', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "app_content_public_read" on storage.objects;
create policy "app_content_public_read" on storage.objects
  for select using (bucket_id = 'app-content');

drop policy if exists "app_content_admin_insert" on storage.objects;
create policy "app_content_admin_insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'app-content' and public.is_admin());

drop policy if exists "app_content_admin_update" on storage.objects;
create policy "app_content_admin_update" on storage.objects
  for update to authenticated using (bucket_id = 'app-content' and public.is_admin()) with check (bucket_id = 'app-content' and public.is_admin());

drop policy if exists "app_content_admin_delete" on storage.objects;
create policy "app_content_admin_delete" on storage.objects
  for delete to authenticated using (bucket_id = 'app-content' and public.is_admin());
