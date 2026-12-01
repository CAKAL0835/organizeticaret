-- WillToYou 014: yönetici panelinden tasarlanan genel formlar (reklam/duyuru bağlantısı için).
--
-- Akış: yönetici formu tasarlar → "form" edge fonksiyonu herkese açık sayfaya form tanımını verir ve
-- gönderimleri alır (doğrulama + hız sınırı + e-posta bildirimi) → yönetici gönderimleri panelde okur.
-- Bu tablolara istemci politikası yoktur: yalnızca aşağıdaki yönetici işlevleri ve servis rolü erişir.

create table if not exists public.forms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  fields jsonb not null default '[]'::jsonb,
  submit_label text not null default 'Gönder',
  success_message text not null default 'Teşekkürler, yanıtınız bize ulaştı.',
  notify_email text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint forms_fields_array check (jsonb_typeof(fields) = 'array' and jsonb_array_length(fields) <= 30),
  constraint forms_title_len check (char_length(title) between 1 and 120)
);
alter table public.forms enable row level security;

create table if not exists public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references public.forms(id) on delete cascade,
  answers jsonb not null,
  ip_hash text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists form_submissions_form_idx on public.form_submissions (form_id, created_at desc);
create index if not exists form_submissions_rate_idx on public.form_submissions (ip_hash, created_at desc);
alter table public.form_submissions enable row level security;

-- ───────────── Yönetici işlevleri ─────────────
create or replace function public.admin_forms()
returns table (
  id uuid, slug text, title text, description text, fields jsonb, submit_label text, success_message text,
  notify_email text, is_active boolean, created_at timestamptz, total bigint, unread bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  return query
    select f.id, f.slug, f.title, f.description, f.fields, f.submit_label, f.success_message, f.notify_email,
           f.is_active, f.created_at,
           (select count(*) from public.form_submissions s where s.form_id = f.id),
           (select count(*) from public.form_submissions s where s.form_id = f.id and not s.is_read)
    from public.forms f
    order by f.created_at desc;
end;
$$;

-- Oluşturur (p_id null) ya da günceller; adres (slug) ilk oluşturmada rastgele üretilir ve değişmez.
create or replace function public.admin_save_form(
  p_id uuid, p_title text, p_description text, p_fields jsonb, p_submit_label text,
  p_success_message text, p_notify_email text, p_is_active boolean
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := p_id;
begin
  perform public.require_admin();
  if p_fields is null or jsonb_typeof(p_fields) <> 'array' then
    raise exception 'invalid fields';
  end if;
  if coalesce(p_notify_email, '') <> '' and p_notify_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid email';
  end if;
  if v_id is null then
    insert into public.forms (slug, title, description, fields, submit_label, success_message, notify_email, is_active)
    values (
      substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
      left(trim(p_title), 120), left(coalesce(p_description, ''), 2000), p_fields,
      left(coalesce(nullif(trim(p_submit_label), ''), 'Gönder'), 40),
      left(coalesce(nullif(trim(p_success_message), ''), 'Teşekkürler, yanıtınız bize ulaştı.'), 400),
      coalesce(p_notify_email, ''), coalesce(p_is_active, true)
    )
    returning id into v_id;
  else
    update public.forms
       set title = left(trim(p_title), 120), description = left(coalesce(p_description, ''), 2000), fields = p_fields,
           submit_label = left(coalesce(nullif(trim(p_submit_label), ''), 'Gönder'), 40),
           success_message = left(coalesce(nullif(trim(p_success_message), ''), 'Teşekkürler, yanıtınız bize ulaştı.'), 400),
           notify_email = coalesce(p_notify_email, ''), is_active = coalesce(p_is_active, true), updated_at = now()
     where id = v_id;
    if not found then
      raise exception 'not found';
    end if;
  end if;
  perform public.log_admin('save_form', null, jsonb_build_object('form', v_id));
  return v_id;
end;
$$;

create or replace function public.admin_delete_form(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  delete from public.forms where id = p_id;
  perform public.log_admin('delete_form', null, jsonb_build_object('form', p_id));
end;
$$;

create or replace function public.admin_form_submissions(p_form uuid, p_limit integer default 200)
returns table (id uuid, answers jsonb, is_read boolean, created_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  return query
    select s.id, s.answers, s.is_read, s.created_at
    from public.form_submissions s
    where s.form_id = p_form
    order by s.created_at desc
    limit least(greatest(p_limit, 1), 500);
end;
$$;

create or replace function public.admin_mark_submission(p_id uuid, p_read boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  update public.form_submissions set is_read = p_read where id = p_id;
end;
$$;

create or replace function public.admin_delete_submission(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  delete from public.form_submissions where id = p_id;
  perform public.log_admin('delete_form_submission', null, jsonb_build_object('submission', p_id));
end;
$$;

revoke execute on function public.admin_forms() from public, anon;
revoke execute on function public.admin_save_form(uuid, text, text, jsonb, text, text, text, boolean) from public, anon;
revoke execute on function public.admin_delete_form(uuid) from public, anon;
revoke execute on function public.admin_form_submissions(uuid, integer) from public, anon;
revoke execute on function public.admin_mark_submission(uuid, boolean) from public, anon;
revoke execute on function public.admin_delete_submission(uuid) from public, anon;
grant execute on function public.admin_forms() to authenticated;
grant execute on function public.admin_save_form(uuid, text, text, jsonb, text, text, text, boolean) to authenticated;
grant execute on function public.admin_delete_form(uuid) to authenticated;
grant execute on function public.admin_form_submissions(uuid, integer) to authenticated;
grant execute on function public.admin_mark_submission(uuid, boolean) to authenticated;
grant execute on function public.admin_delete_submission(uuid) to authenticated;
