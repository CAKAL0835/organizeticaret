-- 013: Çekilişten 1 saat önce hatırlatma bildirimi. 011 ve 012 önce çalışmış olmalı. Tekrar çalıştırmak zararsızdır.
-- Zamanlayıcı (listing-lifecycle, 5 dakikada bir) bu işlevi zaten çağırıyor; ek kurulum gerekmez.

alter table public.listings add column if not exists reminder_sent_at timestamptz;

create or replace function public.process_listing_lifecycle()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  -- Biletler tükendi: çekiliş saatini herkese duyur
  for r in select id, title, seller_id, draw_at from public.listings where status = 'sold_out' and announced_at is null loop
    update public.listings set announced_at = now() where id = r.id;
    insert into public.notifications (user_id, title, body)
    select distinct t.user_id, 'Biletler tükendi: çekiliş yaklaşıyor',
           r.title || ' çekilişinin tüm biletleri satıldı. Çekiliş ' || to_char(r.draw_at at time zone 'UTC', 'DD.MM.YYYY HH24:MI') ||
           ' (UTC) saatinde canlı yapılacak; uygulamadan izleyebilirsiniz.'
      from public.tickets t where t.listing_id = r.id;
    insert into public.notifications (user_id, title, body)
    values (r.seller_id, 'Biletleriniz tükendi', r.title || ' için tüm biletler satıldı. Çekiliş ' || to_char(r.draw_at at time zone 'UTC', 'DD.MM.YYYY HH24:MI') || ' (UTC) saatinde otomatik yapılacak.');
  end loop;

  -- Çekilişe 1 saatten az kaldı: bilet sahiplerine ve satıcıya hatırlatma (bir kez)
  for r in select id, title, seller_id, draw_at from public.listings
            where status = 'sold_out' and reminder_sent_at is null and draw_at is not null
              and draw_at > now() and draw_at <= now() + interval '1 hour' loop
    update public.listings set reminder_sent_at = now() where id = r.id;
    insert into public.notifications (user_id, title, body)
    select distinct t.user_id, 'Canlı çekiliş 1 saat içinde',
           r.title || ' çekilişi ' || to_char(r.draw_at at time zone 'UTC', 'HH24:MI') ||
           ' (UTC) saatinde canlı yapılacak. Biletleriniz otomatik olarak çekilişte; uygulamadan canlı izleyebilirsiniz.'
      from public.tickets t where t.listing_id = r.id;
    insert into public.notifications (user_id, title, body)
    values (r.seller_id, 'Canlı çekiliş 1 saat içinde', r.title || ' çekilişi ' || to_char(r.draw_at at time zone 'UTC', 'HH24:MI') || ' (UTC) saatinde otomatik yapılacak.');
  end loop;

  -- Süresi dolup biletleri satılmayan ilanlar kapanır; alıcılar için iade kaydı açılır
  for r in select id, title, seller_id from public.listings
            where status = 'active' and draw_date is not null and draw_date < now() and tickets_sold < total_tickets loop
    update public.listings set status = 'cancelled', rejection_reason = 'Süre doldu: bilet satışı tamamlanmadı' where id = r.id;
    insert into public.refund_requests (order_id, listing_id, user_id, amount_usd, reason)
    select o.id, o.listing_id, o.user_id, o.amount, 'İlan süresi doldu, bilet satışı tamamlanmadı'
      from public.orders o where o.listing_id = r.id and o.status = 'paid'
    on conflict (order_id) do nothing;
    insert into public.notifications (user_id, title, body)
    select distinct o.user_id, 'Çekiliş iptal edildi', r.title || ' için süre doldu ve tüm biletler satılamadı. Ödemeniz iade edilecektir.'
      from public.orders o where o.listing_id = r.id and o.status = 'paid';
    insert into public.notifications (user_id, title, body)
    values (r.seller_id, 'İlanınızın süresi doldu', r.title || ' ilanının süresi doldu ve tüm biletler satılamadı; ilan kapatıldı.');
    insert into public.audit_log (actor_id, action, entity, entity_id) values (null, 'listing_expired', 'listing', r.id::text);
  end loop;
end;
$$;
revoke all on function public.process_listing_lifecycle() from public, anon, authenticated;
grant execute on function public.process_listing_lifecycle() to service_role;
