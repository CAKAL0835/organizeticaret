-- WillToYou 006: "belirli tarih" artık YIL İÇERMEZ. Kullanıcı bir ay ve gün seçer;
-- hesap için süre dolup teslimat başladıktan sonra, seçilen ay-gün ilk geldiğinde gönderilir
-- (ör. doğum günü, evlilik yıldönümü). Seçilmezse süre dolunca hemen gönderilir.
-- Supabase > SQL Editor'de bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.

alter table public.messages add column if not exists send_month integer;
alter table public.messages add column if not exists send_day integer;
alter table public.videos add column if not exists send_month integer;
alter table public.videos add column if not exists send_day integer;

alter table public.messages drop constraint if exists messages_send_md_chk;
alter table public.messages add constraint messages_send_md_chk
  check ((send_month is null and send_day is null) or (send_month between 1 and 12 and send_day between 1 and 31));
alter table public.videos drop constraint if exists videos_send_md_chk;
alter table public.videos add constraint videos_send_md_chk
  check ((send_month is null and send_day is null) or (send_month between 1 and 12 and send_day between 1 and 31));

-- 005'teki yıllı tarihleri ay-güne çevir
update public.messages set send_month = extract(month from send_at)::int, send_day = extract(day from send_at)::int
 where delivery_mode = 'on_date' and send_at is not null and send_month is null;
update public.videos set send_month = extract(month from send_at)::int, send_day = extract(day from send_at)::int
 where delivery_mode = 'on_date' and send_at is not null and send_month is null;
update public.messages set send_at = null;
update public.videos set send_at = null;

-- Seçilen ay-günün, verilen andan sonraki ilk gelişi (29 Şubat gibi geçersiz günler sonraki geçerli yıla atlar)
create or replace function public.next_occurrence(p_month integer, p_day integer, p_from timestamptz)
returns timestamptz
language plpgsql
immutable
as $$
declare
  y integer := extract(year from p_from)::integer;
  d date;
  i integer;
begin
  for i in 0..8 loop
    begin
      d := make_date(y + i, p_month, p_day);
    exception when others then
      continue;
    end;
    if d >= p_from::date then
      return ((d + time '09:00') at time zone 'UTC');
    end if;
  end loop;
  return p_from;
end;
$$;

-- Yaşarken tarihte gönderme kaldırıldı (005'teki fonksiyon artık kullanılmıyor)
drop function if exists public.activate_scheduled();

-- ───────────── Teslimat oluşturma: seçilen ay-gün vefat doğrulanınca hesaplanır ─────────────
create or replace function public.activate_deliveries(p_user uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  total integer := 0;
  rc integer;
  r record;
  ch text;
  addr text;
  chans text[];
begin
  for r in
    select 'message'::text as kind, m.id as item_id, m.contact_id, m.recipient_name, m.delivery_options as opts,
           case when m.delivery_mode = 'on_date' and m.send_month is not null
                then public.next_occurrence(m.send_month, m.send_day, now()) else now() end as at
      from public.messages m where m.user_id = p_user
    union all
    select 'video'::text, v.id, v.contact_id, v.recipient_name, v.delivery_options,
           case when v.delivery_mode = 'on_date' and v.send_month is not null
                then public.next_occurrence(v.send_month, v.send_day, now()) else now() end
      from public.videos v where v.user_id = p_user
  loop
    chans := case when coalesce(array_length(r.opts, 1), 0) = 0 then array['email'] else r.opts end;
    foreach ch in array chans loop
      addr := null;
      if r.contact_id is not null then
        select case ch
                 when 'email' then c.email
                 when 'sms' then c.phone
                 when 'whatsapp' then coalesce(nullif(c.whatsapp, ''), c.phone)
                 when 'telegram' then c.telegram
                 when 'facebook' then c.facebook
                 when 'instagram' then c.instagram
                 else null
               end
          into addr from public.contacts c where c.id = r.contact_id;
      end if;
      insert into public.deliveries (user_id, kind, item_id, contact_id, recipient_name, channel, to_address, scheduled_for, status, last_error)
      values (
        p_user, r.kind, r.item_id, r.contact_id, r.recipient_name, ch, coalesce(addr, ''), r.at,
        case when ch = 'email' and coalesce(addr, '') <> '' then 'pending' else 'skipped' end,
        case when ch <> 'email' then 'channel_not_supported' when coalesce(addr, '') = '' then 'no_address' else null end
      )
      on conflict do nothing;
      get diagnostics rc = row_count;
      total := total + rc;
    end loop;
  end loop;

  -- Günlük: seçili alıcılara, kayıtların tamamı tek teslimatta
  if exists (select 1 from public.diary_entries where user_id = p_user) then
    for r in
      select c.id as contact_id, c.name, c.email
        from public.diary_recipients d join public.contacts c on c.id = d.contact_id
       where d.user_id = p_user
    loop
      insert into public.deliveries (user_id, kind, contact_id, recipient_name, channel, to_address, scheduled_for, status, last_error)
      values (p_user, 'diary', r.contact_id, r.name, 'email', coalesce(r.email, ''), now(),
              case when coalesce(r.email, '') <> '' then 'pending' else 'skipped' end,
              case when coalesce(r.email, '') = '' then 'no_address' else null end)
      on conflict do nothing;
      get diagnostics rc = row_count;
      total := total + rc;
    end loop;
  end if;

  perform set_config('willtoyou.engine_rpc', '1', true);
  update public.profiles set engine_status = 'deceased', deceased_at = now(), pending_since = null where id = p_user;
  insert into public.engine_events (user_id, kind, detail) values (p_user, 'deceased', jsonb_build_object('deliveries', total));
  return total;
end;
$$;
revoke all on function public.activate_deliveries(uuid) from public, anon, authenticated;
