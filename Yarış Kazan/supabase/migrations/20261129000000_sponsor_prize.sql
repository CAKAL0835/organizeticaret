-- =====================================================================
-- Sponsor cevap linki, değişken ödül ve görev şartlı ödül hakkı
-- (Patronun 28.11 ses kaydı: cevaplar yönetimin atadığı sponsor platformu
--  üzerinden verilir; ödül para veya ürün olabilir; herkes yarışır ama
--  ödülü yalnızca o günün sosyal görevini tamamlayanlar alır.)
-- =====================================================================

-- Yarışma başına sponsor ve ödül
alter table public.contests
  add column if not exists sponsor_name text,          -- örn. 'Acil Destek'
  add column if not exists answer_url text,            -- "Yarışmaya Katıl" bu linke yönlendirir
  add column if not exists prize_label text,           -- örn. '1.000.000 TL' veya 'Sıfır Otomobil'
  add column if not exists prize_amount numeric check (prize_amount is null or prize_amount >= 0); -- nakit ödül (TL); ürünse boş

-- Ödemede ödülün adı (ürün ödüller için)
alter table public.payouts
  add column if not exists prize_label text;

-- Sponsor sayfalarına gömülecek cevap butonunun yayınlandığı web adresi
alter table public.settings
  add column if not exists public_web_url text;

-- Ödül ertesi sabah 08:30'da hesapta (ses kaydı); saat Ayarlar'dan değiştirilebilir
alter table public.settings alter column payout_time set default '08:30';
update public.settings set payout_time = '08:30' where payout_time = '08:00';

-- Kullanıcı bu yarışmanın ödülüne hak kazandı mı?
-- O günün yayındaki tüm görevleri onaylanmış olmalı; görev yoksa herkes hak sahibi.
create or replace function public.prize_eligible(p_contest uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  -- Yarışmacı yalnızca kendi durumunu, yönetici herkesinkini sorgulayabilir
  select case when not (public.is_admin() or p_user = auth.uid()) then null else not exists (
    select 1
    from contests c
    join tasks t on t.task_date = c.contest_date and t.is_published
    where c.id = p_contest
      and not exists (
        select 1 from task_submissions s
        where s.task_id = t.id and s.user_id = p_user and s.status = 'approved'
      )
  ) end;
$$;

-- Kazananı ilan eder. Görevi tamamlamadıysa yarışmayı kazanır ama ödeme kaydı açılmaz (null döner).
create or replace function public.declare_winner(p_contest uuid, p_user uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_settings settings;
  v_contest contests;
  v_amount numeric;
  v_label text;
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

  if not public.prize_eligible(p_contest, p_user) then
    delete from payouts where contest_id = p_contest;
    return null;
  end if;

  -- Yarışmaya ödül girilmediyse ayarlardaki günlük ödül kullanılır
  v_amount := coalesce(v_contest.prize_amount, case when v_contest.prize_label is null then v_settings.prize_amount else 0 end);
  v_label := coalesce(v_contest.prize_label, replace(to_char(v_amount, 'FM999,999,999,990'), ',', '.') || ' TL');

  insert into payouts (contest_id, user_id, amount, prize_label, status, scheduled_for)
  values (
    p_contest, p_user, v_amount, v_label,
    case when v_amount > 0 then 'awaiting_iban' else 'pending' end, -- ürün ödülde IBAN istenmez
    ((v_contest.contest_date + 1)::text || ' ' || v_settings.payout_time)::timestamp at time zone 'Europe/Istanbul'
  )
  on conflict (contest_id) do update
    set user_id = excluded.user_id, amount = excluded.amount, prize_label = excluded.prize_label,
        iban = null, status = excluded.status, scheduled_for = excluded.scheduled_for
  returning id into v_payout;
  return v_payout;
end;
$$;

revoke execute on function public.prize_eligible(uuid, uuid) from anon;
revoke execute on function public.declare_winner(uuid, uuid) from anon;
grant execute on function public.prize_eligible(uuid, uuid) to authenticated;
grant execute on function public.declare_winner(uuid, uuid) to authenticated;
