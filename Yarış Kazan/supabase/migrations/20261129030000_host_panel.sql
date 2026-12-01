-- =====================================================================
-- SUNUCU PANELİ
-- Sunucular ayrı uygulama kullanmaz: yönetici bir sunucuyu kullanıcı hesabına bağlar,
-- o kişi yarışmacı uygulamasında "Sunucu Paneline Geç" ile panele geçer.
-- Sunucu: soruyu yayınlar/kapatır, doğru cevabı, katılım sayılarını ve finalistleri görür.
-- Yarışmacılar doğru cevabı yine hiçbir koşulda göremez (question_keys yalnızca bu fonksiyonlarla okunur).
-- =====================================================================

alter table public.hosts
  add column if not exists user_id uuid unique references public.profiles on delete set null;

-- Giriş yapan kişi bir sunucu hesabı mı (yayında/kapalı fark etmez)
create or replace function public.is_host()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from hosts where user_id = auth.uid());
$$;

-- Sunucu ekranı için tek seferde tüm canlı bilgiler (panel birkaç saniyede bir çağırır)
create or replace function public.host_console(p_contest uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_live uuid;
  v_result jsonb;
begin
  if not (public.is_admin() or public.is_host()) then raise exception 'Yetkisiz işlem'; end if;

  select id into v_live from questions where contest_id = p_contest and status = 'live' limit 1;

  select jsonb_build_object(
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', q.id, 'text', q.text, 'options', q.options, 'time_limit', q.time_limit,
        'status', q.status, 'published_at', q.published_at, 'correct_answer', k.correct_answer
      ) order by q.sort_order, q.created_at)
      from questions q left join question_keys k on k.question_id = q.id
      where q.contest_id = p_contest
    ), '[]'::jsonb),
    'distribution', (
      select jsonb_build_array(
        count(*) filter (where answer = 0), count(*) filter (where answer = 1),
        count(*) filter (where answer = 2), count(*) filter (where answer = 3))
      from answers where question_id = v_live
    ),
    'stats', (
      select jsonb_build_object(
        'total_players', count(*),
        'still_perfect', count(*) filter (where p.status = 'playing' and not exists (
          select 1 from questions q
          join question_keys k on k.question_id = q.id
          left join answers a on a.question_id = q.id and a.user_id = p.user_id
          where q.contest_id = p_contest and q.status = 'closed'
            and (a.answer is null or a.answer <> k.correct_answer))),
        'finalist_count', count(*) filter (where p.status = 'finalist'),
        'eliminated_count', count(*) filter (where p.status = 'eliminated'))
      from participants p where p.contest_id = p_contest
    ),
    'finalists', coalesce((
      select jsonb_agg(jsonb_build_object('name', pr.name, 'city', pr.city, 'status', p.status) order by pr.name)
      from participants p join profiles pr on pr.id = p.user_id
      where p.contest_id = p_contest and p.status in ('finalist', 'winner')
    ), '[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;

-- Soruyu yayınla (aynı anda tek soru yayında olur)
create or replace function public.host_publish_question(p_question uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contest uuid;
begin
  if not (public.is_admin() or public.is_host()) then raise exception 'Yetkisiz işlem'; end if;
  select q.contest_id into v_contest
  from questions q join contests c on c.id = q.contest_id
  where q.id = p_question and q.status = 'draft' and c.status in ('live', 'final');
  if v_contest is null then raise exception 'Bu soru yayınlanamaz (yarışma canlı değil ya da soru zaten yayınlandı)'; end if;
  if not exists (select 1 from question_keys where question_id = p_question) then
    raise exception 'Bu sorunun doğru cevabı tanımlı değil';
  end if;
  update questions set status = 'closed', closed_at = now() where contest_id = v_contest and status = 'live';
  update questions set status = 'live', published_at = now() where id = p_question;
end;
$$;

-- Yayındaki soruyu kapat (süre dolunca panel de otomatik çağırır)
create or replace function public.host_close_question(p_question uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not (public.is_admin() or public.is_host()) then raise exception 'Yetkisiz işlem'; end if;
  update questions set status = 'closed', closed_at = now() where id = p_question and status = 'live';
end;
$$;

revoke execute on function public.host_console(uuid) from anon;
revoke execute on function public.host_publish_question(uuid) from anon;
revoke execute on function public.host_close_question(uuid) from anon;
grant execute on function public.is_host() to authenticated;
grant execute on function public.host_console(uuid) to authenticated;
grant execute on function public.host_publish_question(uuid) to authenticated;
grant execute on function public.host_close_question(uuid) to authenticated;

