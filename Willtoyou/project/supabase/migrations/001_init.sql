-- WillToYou: ilk şema
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın.

create extension if not exists "pgcrypto";

-- ───────────── Profiller ─────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  plan text not null default 'free' check (plan in ('free', 'silver', 'gold', 'platinum')),
  subscription_end timestamptz,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Kullanıcı kendi rolünü / planını değiştiremesin.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.plan := old.plan;
    new.subscription_end := old.subscription_end;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect on public.profiles;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_columns();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_admin_all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

-- ───────────── Kişiler (aile + arkadaş) ─────────────
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  kind text not null check (kind in ('family', 'friend')),
  name text not null,
  email text not null default '',
  phone text not null default '',
  relationship text not null default '',
  whatsapp text not null default '',
  telegram text not null default '',
  facebook text not null default '',
  instagram text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists contacts_user_idx on public.contacts (user_id, kind);

-- ───────────── Mektuplar ─────────────
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  recipient_name text not null,
  recipient_type text not null default 'family' check (recipient_type in ('family', 'friend')),
  title text not null,
  content text not null default '',
  delivery_options text[] not null default '{}',
  send_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists messages_user_idx on public.messages (user_id);

-- ───────────── Videolar ─────────────
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  recipient_name text not null,
  recipient_type text not null default 'family' check (recipient_type in ('family', 'friend')),
  title text not null,
  description text not null default '',
  storage_path text,
  duration_seconds integer,
  delivery_options text[] not null default '{}',
  send_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists videos_user_idx on public.videos (user_id);

-- ───────────── Günlük ─────────────
create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  entry_date date not null default current_date,
  content text not null default '',
  recipient_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists diary_user_idx on public.diary_entries (user_id);

-- Günlük alıcıları (en fazla 3 kişi seçimi)
create table if not exists public.diary_recipients (
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  primary key (user_id, contact_id)
);

-- ───────────── RLS (herkes yalnızca kendi verisini görür) ─────────────
do $$
declare t text;
begin
  foreach t in array array['contacts', 'messages', 'videos', 'diary_entries', 'diary_recipients'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s_owner" on public.%I', t, t);
    execute format('create policy "%s_owner" on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t, t);
    execute format('drop policy if exists "%s_admin_read" on public.%I', t, t);
    execute format('create policy "%s_admin_read" on public.%I for select using (public.is_admin())', t, t);
  end loop;
end $$;

-- ───────────── Video deposu ─────────────
insert into storage.buckets (id, name, public, file_size_limit)
values ('videos', 'videos', false, 104857600)
on conflict (id) do nothing;

drop policy if exists "videos_storage_owner" on storage.objects;
create policy "videos_storage_owner" on storage.objects for all
  using (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'videos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ───────────── İlk yönetici ─────────────
-- Önce uygulamadan normal bir hesap oluşturun, sonra e-postanızı yazarak çalıştırın:
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'SIZIN_EMAILINIZ');
