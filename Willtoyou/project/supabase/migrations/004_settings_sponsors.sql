-- WillToYou 004: kullanıcıya özel hareketsizlik ayarları + reklam (sponsor) kaydırıcısı
-- Supabase > SQL Editor'de bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.

-- ───────────── 1) Kullanıcının kendi seçtiği süre / uyarı sayısı / onay ─────────────
alter table public.profiles add column if not exists inactivity_days integer not null default 30;
alter table public.profiles add column if not exists warning_count integer not null default 4;
alter table public.profiles add column if not exists consent_at timestamptz;
alter table public.profiles add column if not exists setup_done boolean not null default false;

alter table public.profiles drop constraint if exists profiles_inactivity_days_chk;
alter table public.profiles add constraint profiles_inactivity_days_chk check (inactivity_days in (15, 30, 60, 90));
alter table public.profiles drop constraint if exists profiles_warning_count_chk;
alter table public.profiles add constraint profiles_warning_count_chk check (warning_count between 4 and 6);

-- ───────────── 2) Reklam kaydırıcısı: görseller herkese açık, yalnızca yönetici yükler ─────────────
insert into storage.buckets (id, name, public) values ('sponsors', 'sponsors', true)
on conflict (id) do nothing;

drop policy if exists "sponsors_admin_insert" on storage.objects;
drop policy if exists "sponsors_admin_update" on storage.objects;
drop policy if exists "sponsors_admin_delete" on storage.objects;
create policy "sponsors_admin_insert" on storage.objects for insert with check (bucket_id = 'sponsors' and public.is_admin());
create policy "sponsors_admin_update" on storage.objects for update using (bucket_id = 'sponsors' and public.is_admin());
create policy "sponsors_admin_delete" on storage.objects for delete using (bucket_id = 'sponsors' and public.is_admin());

insert into public.app_config (key, value) values ('sponsors', '[]'::jsonb)
on conflict (key) do nothing;

create or replace function public.admin_set_config(p_key text, p_value jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  if p_key not in ('pricing', 'limits', 'features', 'sponsors') then
    raise exception 'invalid key';
  end if;
  if p_key = 'sponsors' and (jsonb_typeof(p_value) <> 'array' or jsonb_array_length(p_value) > 10) then
    raise exception 'sponsors must be a list of at most 10 items';
  end if;
  insert into public.app_config (key, value, updated_at, updated_by)
  values (p_key, p_value, now(), auth.uid())
  on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = auth.uid();
  perform public.log_admin('set_config', null, jsonb_build_object('key', p_key));
end;
$$;

revoke all on function public.admin_set_config(text, jsonb) from public, anon;
grant execute on function public.admin_set_config(text, jsonb) to authenticated;
