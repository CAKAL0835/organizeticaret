-- Yönetim girişi: ikinci adım artık e-postaya gelen tek kullanımlık kod (Authenticator/TOTP kaldırıldı).
--
-- Akış: şifre ile giriş (aal1 oturum) → "admin-code" fonksiyonu yöneticinin e-postasına 6 haneli kod yollar →
-- admin_verify_code(kod) bu OTURUMU doğrulanmış işaretler → is_admin() yalnızca doğrulanmış oturumlarda true döner.
-- Güvenlik:
--   * Kod yalnızca özet (sha256 + tuz) olarak saklanır, 10 dakika geçerlidir, 5 yanlış denemede kilitlenir.
--   * Doğrulama oturuma (session_id) bağlıdır; başka oturum bundan yararlanamaz. En çok 30 gün geçerlidir.
--   * Bu tablolara hiçbir istemci politikası yoktur: yalnızca aşağıdaki işlevler ve servis rolü erişir.

create table if not exists public.admin_login_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  session_id uuid not null,
  code_hash text not null,
  salt text not null,
  attempts integer not null default 0,
  used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_login_codes_user_idx on public.admin_login_codes (user_id, created_at desc);
alter table public.admin_login_codes enable row level security;

create table if not exists public.admin_verified_sessions (
  session_id uuid primary key,
  user_id uuid not null,
  verified_at timestamptz not null default now()
);
alter table public.admin_verified_sessions enable row level security;

-- Oturum kimliği JWT içinden; yoksa (eski oturum) null
create or replace function public.current_session_id()
returns uuid
language sql
stable
as $$
  select nullif(auth.jwt() ->> 'session_id', '')::uuid;
$$;

-- Yönetici = rol + e-posta kodu doğrulanmış oturum
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
     and exists (
       select 1 from public.admin_verified_sessions v
       where v.session_id = public.current_session_id()
         and v.user_id = auth.uid()
         and v.verified_at > now() - interval '30 days'
     );
$$;

-- Bu oturum doğrulanmış mı?
create or replace function public.admin_is_verified()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_admin();
$$;

-- Kodu doğrula. Doğruysa true; yanlışsa false; çok yanlış denemede 'too_many' hatası.
create or replace function public.admin_verify_code(p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sid uuid := public.current_session_id();
  v_row public.admin_login_codes%rowtype;
begin
  if v_uid is null or v_sid is null then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = v_uid and role = 'admin') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_code is null or p_code !~ '^[0-9]{6}$' then
    return false;
  end if;

  select * into v_row
  from public.admin_login_codes
  where user_id = v_uid and session_id = v_sid and used = false and expires_at > now()
  order by created_at desc
  limit 1
  for update;

  if not found then
    return false;
  end if;
  if v_row.attempts >= 5 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;

  update public.admin_login_codes set attempts = attempts + 1 where id = v_row.id;

  if encode(sha256(convert_to(v_row.salt || p_code, 'UTF8')), 'hex') <> v_row.code_hash then
    return false;
  end if;

  update public.admin_login_codes set used = true where id = v_row.id;
  insert into public.admin_verified_sessions (session_id, user_id, verified_at)
  values (v_sid, v_uid, now())
  on conflict (session_id) do update set verified_at = now(), user_id = excluded.user_id;

  -- Eski kayıtları temizle
  delete from public.admin_verified_sessions where verified_at < now() - interval '30 days';
  delete from public.admin_login_codes where created_at < now() - interval '1 day';

  perform public.log_admin('login_verified', null, '{}'::jsonb);
  return true;
end;
$$;

-- Bu oturumun doğrulamasını sil (çıkış)
create or replace function public.admin_forget_session()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.admin_verified_sessions where session_id = public.current_session_id() and user_id = auth.uid();
$$;

revoke all on function public.current_session_id() from public, anon;
revoke all on function public.admin_is_verified() from public, anon;
revoke all on function public.admin_verify_code(text) from public, anon;
revoke all on function public.admin_forget_session() from public, anon;
grant execute on function public.current_session_id() to authenticated;
grant execute on function public.admin_is_verified() to authenticated;
grant execute on function public.admin_verify_code(text) to authenticated;
grant execute on function public.admin_forget_session() to authenticated;
