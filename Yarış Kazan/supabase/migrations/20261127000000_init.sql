-- =====================================================================
-- Yarış Kazan — ortak veritabanı şeması (mobil uygulama + admin uygulaması)
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- PROFİLLER (her Supabase Auth kullanıcısı için bir satır)
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '',
  email text,
  phone text,
  city text,
  age int check (age is null or age between 12 and 120),
  gender text check (gender in ('male', 'female', 'unspecified')),
  referral_code text unique not null default upper(substr(md5(gen_random_uuid()::text), 1, 8)),
  referred_by text,
  is_phone_verified boolean not null default false,
  is_admin boolean not null default false,
  is_banned boolean not null default false,
  created_at timestamptz not null default now()
);

-- Yönetici mi? (RLS politikalarında kullanılır; security definer ile döngüsüz okunur)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- Yeni Auth kullanıcısı kaydolunca profil satırı oluştur
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, phone, city, age, gender, referred_by)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'city',
    nullif(new.raw_user_meta_data ->> 'age', '')::int,
    new.raw_user_meta_data ->> 'gender',
    new.raw_user_meta_data ->> 'referred_by'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Yönetici olmayanlar yetki alanlarını değiştiremez
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
as $$
begin
  if not public.is_admin() then
    new.is_admin := old.is_admin;
    new.is_banned := old.is_banned;
    new.referral_code := old.referral_code;
    new.email := old.email;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- Davet sayısı (davet kodunu kullanan kişi sayısı)
create or replace view public.profile_referral_counts
with (security_invoker = true) as
  select p.id, count(r.id)::int as referral_count
  from public.profiles p
  left join public.profiles r on r.referred_by = p.referral_code
  group by p.id;

-- ---------------------------------------------------------------------
-- AYARLAR (tek satır)
-- ---------------------------------------------------------------------
create table public.settings (
  id int primary key default 1 check (id = 1),
  live_show_time text not null default '20:30',
  prize_amount numeric not null default 1000000,
  tomorrow_prize text not null default '1.000.000 TL',
  payout_time text not null default '08:00',
  invite_message text not null default 'Yarış Kazan''a katıl, her gün canlı yarışmada 1.000.000 TL kazanma şansı yakala!',
  is_live boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1);

-- ---------------------------------------------------------------------
-- SUNUCULAR
-- ---------------------------------------------------------------------
create table public.hosts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  link text,
  location text,
  is_active boolean not null default true,   -- bugünkü yayında
  is_tomorrow boolean not null default false, -- yarının sunucusu olarak duyurulur
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- SOSYAL GÖREVLER ve TESLİMLER
-- ---------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  organization text,
  amount numeric check (amount is null or amount >= 0),
  task_date date not null,          -- görevin geçerli olduğu yarışma günü
  deadline timestamptz,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.task_submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  method text not null check (method in ('card', 'wallet', 'transfer')),
  receipt_path text,                -- storage: receipts/<user_id>/...
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note text,
  reviewed_by uuid references public.profiles,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (task_id, user_id)
);

-- ---------------------------------------------------------------------
-- YARIŞMALAR, SORULAR, CEVAPLAR
-- ---------------------------------------------------------------------
create table public.contests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  contest_date date not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'final', 'finished')),
  winner_id uuid references public.profiles,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid references public.contests on delete set null, -- null: soru havuzunda
  text text not null,
  options text[] not null check (array_length(options, 1) = 4),
  time_limit int not null default 10 check (time_limit between 5 and 120),
  sort_order int not null default 0,
  status text not null default 'draft' check (status in ('draft', 'live', 'closed')),
  published_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Doğru cevaplar AYRI tabloda: yarışmacılar hiçbir koşulda okuyamaz
create table public.question_keys (
  question_id uuid primary key references public.questions on delete cascade,
  correct_answer int not null check (correct_answer between 0 and 3)
);

create table public.participants (
  contest_id uuid not null references public.contests on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  status text not null default 'playing' check (status in ('playing', 'finalist', 'eliminated', 'winner')),
  joined_at timestamptz not null default now(),
  primary key (contest_id, user_id)
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  answer int not null check (answer between 0 and 3),
  created_at timestamptz not null default now(),
  unique (question_id, user_id)
);

-- ---------------------------------------------------------------------
-- ÖDÜL ÖDEMELERİ
-- ---------------------------------------------------------------------
create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references public.contests on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  amount numeric not null,
  iban text,
  status text not null default 'awaiting_iban' check (status in ('awaiting_iban', 'pending', 'paid')),
  scheduled_for timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (contest_id)
);

-- ---------------------------------------------------------------------
-- BİLDİRİMLER (uygulama içi duyurular)
-- ---------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  target_city text,                 -- null: herkese
  created_by uuid references public.profiles default auth.uid(),
  created_at timestamptz not null default now()
);

-- =====================================================================
-- RLS (satır düzeyi güvenlik)
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.hosts enable row level security;
alter table public.tasks enable row level security;
alter table public.task_submissions enable row level security;
alter table public.contests enable row level security;
alter table public.questions enable row level security;
alter table public.question_keys enable row level security;
alter table public.participants enable row level security;
alter table public.answers enable row level security;
alter table public.payouts enable row level security;
alter table public.notifications enable row level security;

-- Profiller: herkes kendini, yönetici herkesi
create policy "profiles_select" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update" on public.profiles for update using (id = auth.uid() or public.is_admin());
create policy "profiles_delete_admin" on public.profiles for delete using (public.is_admin());

-- Ayarlar ve sunucular: herkes okur (giriş ekranı dahil), yönetici yazar
create policy "settings_read" on public.settings for select using (true);
create policy "settings_admin" on public.settings for update using (public.is_admin());
create policy "hosts_read" on public.hosts for select using (true);
create policy "hosts_admin" on public.hosts for all using (public.is_admin()) with check (public.is_admin());

-- Görevler: girişli kullanıcı yayınlananları okur, yönetici hepsini yönetir
create policy "tasks_read" on public.tasks for select using ((is_published and auth.uid() is not null) or public.is_admin());
create policy "tasks_admin" on public.tasks for all using (public.is_admin()) with check (public.is_admin());

-- Görev teslimleri: kullanıcı kendi teslimini 'pending' olarak ekler/görür; onayı yalnızca yönetici verir
create policy "subs_read" on public.task_submissions for select using (user_id = auth.uid() or public.is_admin());
create policy "subs_insert_own" on public.task_submissions for insert with check (user_id = auth.uid() and status = 'pending');
create policy "subs_admin" on public.task_submissions for update using (public.is_admin()) with check (public.is_admin());
create policy "subs_admin_delete" on public.task_submissions for delete using (public.is_admin());

-- Yarışmalar: girişli kullanıcı okur, yönetici yönetir
create policy "contests_read" on public.contests for select using (auth.uid() is not null);
create policy "contests_admin" on public.contests for all using (public.is_admin()) with check (public.is_admin());

-- Sorular: yarışmacı yalnızca yayınlanmış/kapanmış soruları görür (taslaklar gizli)
create policy "questions_read" on public.questions for select using (status <> 'draft' or public.is_admin());
create policy "questions_admin" on public.questions for all using (public.is_admin()) with check (public.is_admin());

-- Doğru cevaplar: YALNIZCA yönetici
create policy "keys_admin" on public.question_keys for all using (public.is_admin()) with check (public.is_admin());

-- Katılımcılar: kullanıcı kendi katılımını ekler/görür; durumunu yalnızca yönetici değiştirir
create policy "participants_read" on public.participants for select using (user_id = auth.uid() or public.is_admin());
create policy "participants_join" on public.participants for insert with check (
  user_id = auth.uid() and status = 'playing'
  and not exists (select 1 from public.profiles where id = auth.uid() and is_banned)
);
create policy "participants_admin" on public.participants for update using (public.is_admin()) with check (public.is_admin());
create policy "participants_admin_delete" on public.participants for delete using (public.is_admin());

-- Cevaplar: kullanıcı yalnızca yayındaki soruya, bir kez cevap verir; değiştiremez
create policy "answers_read" on public.answers for select using (user_id = auth.uid() or public.is_admin());
create policy "answers_insert" on public.answers for insert with check (
  user_id = auth.uid()
  and exists (select 1 from public.questions q where q.id = question_id and q.status = 'live')
  and not exists (select 1 from public.profiles where id = auth.uid() and is_banned)
);
create policy "answers_admin_delete" on public.answers for delete using (public.is_admin());

-- Ödemeler: kazanan kendi kaydını görür; IBAN'ı submit_iban() ile girer
create policy "payouts_read" on public.payouts for select using (user_id = auth.uid() or public.is_admin());
create policy "payouts_admin" on public.payouts for all using (public.is_admin()) with check (public.is_admin());

-- Bildirimler: girişli kullanıcı okur, yönetici yazar
create policy "notifications_read" on public.notifications for select using (auth.uid() is not null);
create policy "notifications_admin" on public.notifications for all using (public.is_admin()) with check (public.is_admin());

-- =====================================================================
-- YARIŞMA İŞLEMLERİ (yalnızca yönetici çağırabilir)
-- =====================================================================

-- Bir yarışmadaki canlı istatistikler
create or replace function public.contest_stats(p_contest uuid)
returns table (total_players int, still_perfect int, finalist_count int, eliminated_count int)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Yetkisiz işlem'; end if;
  return query
  select
    count(*)::int,
    count(*) filter (where p.status = 'playing' and not exists (
      select 1 from questions q
      join question_keys k on k.question_id = q.id
      left join answers a on a.question_id = q.id and a.user_id = p.user_id
      where q.contest_id = p_contest and q.status = 'closed'
        and (a.answer is null or a.answer <> k.correct_answer)
    ))::int,
    count(*) filter (where p.status = 'finalist')::int,
    count(*) filter (where p.status = 'eliminated')::int
  from participants p
  where p.contest_id = p_contest;
end;
$$;

-- Kapanmış tüm soruları doğru cevaplayanları finalist, diğerlerini elenmiş yapar.
-- (Cevaplar boyunca kimse doğru/yanlış bilmez; durum ancak bu adımda değişir.)
create or replace function public.select_finalists(p_contest uuid)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  if not public.is_admin() then raise exception 'Yetkisiz işlem'; end if;

  update participants p
  set status = case when not exists (
      select 1 from questions q
      join question_keys k on k.question_id = q.id
      left join answers a on a.question_id = q.id and a.user_id = p.user_id
      where q.contest_id = p_contest and q.status = 'closed'
        and (a.answer is null or a.answer <> k.correct_answer)
    ) then 'finalist' else 'eliminated' end
  where p.contest_id = p_contest and p.status = 'playing';

  update contests set status = 'final' where id = p_contest;

  select count(*) into v_count from participants where contest_id = p_contest and status = 'finalist';
  return v_count;
end;
$$;

-- Kazananı ilan eder ve ödeme kaydını açar (ödeme ertesi gün ayardaki saatte)
create or replace function public.declare_winner(p_contest uuid, p_user uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings settings;
  v_contest contests;
  v_payout uuid;
begin
  if not public.is_admin() then raise exception 'Yetkisiz işlem'; end if;
  select * into v_settings from settings where id = 1;
  select * into v_contest from contests where id = p_contest;

  update participants set status = 'winner' where contest_id = p_contest and user_id = p_user;
  if not found then raise exception 'Bu kullanıcı yarışmaya katılmamış'; end if;
  update participants set status = 'eliminated' where contest_id = p_contest and user_id <> p_user and status in ('playing', 'finalist');
  update contests set status = 'finished', winner_id = p_user, finished_at = now() where id = p_contest;
  update settings set is_live = false, updated_at = now() where id = 1;

  insert into payouts (contest_id, user_id, amount, scheduled_for)
  values (
    p_contest, p_user, v_settings.prize_amount,
    ((v_contest.contest_date + 1)::text || ' ' || v_settings.payout_time)::timestamp at time zone 'Europe/Istanbul'
  )
  on conflict (contest_id) do update set user_id = excluded.user_id, amount = excluded.amount, iban = null, status = 'awaiting_iban'
  returning id into v_payout;
  return v_payout;
end;
$$;

-- Kazanan IBAN'ını girer (yalnızca kendi ödemesi, yalnızca IBAN beklenirken)
create or replace function public.submit_iban(p_payout uuid, p_iban text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_iban text := upper(regexp_replace(p_iban, '\s', '', 'g'));
begin
  if v_iban !~ '^TR[0-9]{24}$' then raise exception 'Geçersiz IBAN'; end if;
  update payouts set iban = v_iban, status = 'pending'
  where id = p_payout and user_id = auth.uid() and status = 'awaiting_iban';
  if not found then raise exception 'Ödeme kaydı bulunamadı'; end if;
end;
$$;

revoke execute on function public.contest_stats(uuid) from anon;
revoke execute on function public.select_finalists(uuid) from anon;
revoke execute on function public.declare_winner(uuid, uuid) from anon;
revoke execute on function public.submit_iban(uuid, text) from anon;

-- =====================================================================
-- DEKONT DEPOSU (özel)
-- =====================================================================
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
on conflict (id) do nothing;

create policy "receipts_upload_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "receipts_read" on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- =====================================================================
-- CANLI GÜNCELLEMELER (Realtime)
-- =====================================================================
alter publication supabase_realtime add table public.settings, public.contests, public.questions, public.participants, public.payouts;
