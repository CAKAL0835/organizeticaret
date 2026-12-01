-- WillToYou 005: mektup/video için teslimat biçimi
--   on_date  = seçilen tarihte gönder (kullanıcı hayattayken de)
--   on_death = "başıma bir şey gelirse": vefat doğrulanınca gönder
-- Alıcı sonradan atanabilir; atanana kadar gönderilmez.
-- Supabase > SQL Editor'de bir kez çalıştırın. Tekrar çalıştırmak zararsızdır.

alter table public.messages add column if not exists delivery_mode text not null default 'on_death';
alter table public.videos add column if not exists delivery_mode text not null default 'on_death';

alter table public.messages drop constraint if exists messages_delivery_mode_chk;
alter table public.messages add constraint messages_delivery_mode_chk check (delivery_mode in ('on_date', 'on_death'));
alter table public.videos drop constraint if exists videos_delivery_mode_chk;
alter table public.videos add constraint videos_delivery_mode_chk check (delivery_mode in ('on_date', 'on_death'));

-- Eski kayıtlarda tarihi olanlar "tarihte gönder" sayılır
update public.messages set delivery_mode = 'on_date' where send_at is not null and delivery_mode = 'on_death';
update public.videos set delivery_mode = 'on_date' where send_at is not null and delivery_mode = 'on_death';

-- Alıcısız taslak olabilsin
alter table public.messages alter column recipient_name set default '';
alter table public.videos alter column recipient_name set default '';

-- ───────────── Zamanı gelen "tarihte gönder" öğelerini teslimata çevir (saatlik motor çağırır) ─────────────
create or replace function public.activate_scheduled()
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
    select 'message'::text as kind, m.id as item_id, m.user_id, m.contact_id, m.recipient_name, m.delivery_options as opts, m.send_at as at
      from public.messages m
      join public.profiles p on p.id = m.user_id
     where m.delivery_mode = 'on_date' and m.send_at <= now() and m.contact_id is not null and p.engine_status <> 'deceased'
    union all
    select 'video'::text, v.id, v.user_id, v.contact_id, v.recipient_name, v.delivery_options, v.send_at
      from public.videos v
      join public.profiles p on p.id = v.user_id
     where v.delivery_mode = 'on_date' and v.send_at <= now() and v.contact_id is not null and p.engine_status <> 'deceased'
  loop
    chans := case when coalesce(array_length(r.opts, 1), 0) = 0 then array['email'] else r.opts end;
    foreach ch in array chans loop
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
      insert into public.deliveries (user_id, kind, item_id, contact_id, recipient_name, channel, to_address, scheduled_for, status, last_error)
      values (
        r.user_id, r.kind, r.item_id, r.contact_id, r.recipient_name, ch, coalesce(addr, ''), r.at,
        case when ch = 'email' and coalesce(addr, '') <> '' then 'pending' else 'skipped' end,
        case when ch <> 'email' then 'channel_not_supported' when coalesce(addr, '') = '' then 'no_address' else null end
      )
      on conflict do nothing;
      get diagnostics rc = row_count;
      total := total + rc;
    end loop;
  end loop;
  return total;
end;
$$;
revoke all on function public.activate_scheduled() from public, anon, authenticated;
