-- WillToYou 018: bakım düzeltmeleri.
--  1) Zamanlayıcıların fonksiyon çağrıları 5 sn'de zaman aşımına düşüyordu (motor ~5 sn sürüyor): bekleme 60 sn.
--  2) PayTR'nin anında reddettiği ödemelerde bildirim gelmez ve kayıt "pending" kalır: 48 saatten eski, hiç bildirim
--     almamış bekleyen ödemeler saatlik bakımda "failed" (stale_no_callback) yapılır. Geç gelen BAŞARILI bildirim yine uygulanır.
--  3) Sağlık kontrolünde test amaçlı oluşan boş hata kaydı silinir.

-- 1) Zamanlayıcı bekleme süresi (gizli anahtar içeren komutlar yeniden yazılmaz, yalnızca süre parametresi eklenir)
do $$
declare
  j record;
begin
  for j in select jobid, command from cron.job where command like '%net.http_post(%' and command not like '%timeout_milliseconds%' loop
    perform cron.alter_job(j.jobid, command := replace(j.command, 'net.http_post(', 'net.http_post(timeout_milliseconds := 60000, '));
  end loop;
end $$;

-- 2) Takılı ödemeleri kapat
create or replace function public.paytr_fulfill(p_oid text, p_success boolean, p_amount integer, p_reason text default '', p_utoken text default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  pay public.payments%rowtype;
  v_plan text;
  v_months integer;
  v_base timestamptz;
  v_end timestamptz;
begin
  select * into pay from public.payments where merchant_oid = p_oid for update;
  if not found then
    return 'unknown';
  end if;
  -- Zaman aşımıyla kapatılmış bir ödemenin BAŞARILI bildirimi sonradan gelirse yine uygulanır (para çekilmiş demektir)
  if pay.status = 'failed' and pay.failed_reason = 'stale_no_callback' and p_success then
    update public.payments set status = 'pending', failed_reason = '' where id = pay.id;
    pay.status := 'pending';
  end if;
  if pay.status <> 'pending' then
    return pay.status; -- PayTR aynı bildirimi tekrar yollayabilir; ikinci kez uygulanmaz
  end if;

  if not p_success then
    update public.payments set status = 'failed', failed_reason = left(coalesce(p_reason, ''), 300) where id = pay.id;
    if coalesce(pay.ref ->> 'recurring', '') = 'true' then
      update public.billing_profiles
         set fail_count = fail_count + 1, auto_renew = case when fail_count + 1 >= 3 then false else auto_renew end, updated_at = now()
       where user_id = pay.user_id;
    end if;
    return 'failed';
  end if;

  -- Ödenen tutar, bizim hesapladığımızla birebir aynı olmalı
  if p_amount is distinct from pay.amount_cents then
    update public.payments set status = 'failed', failed_reason = 'amount_mismatch' where id = pay.id;
    return 'failed';
  end if;

  if pay.kind = 'plan' then
    v_plan := pay.ref ->> 'plan';
    v_months := coalesce((pay.ref ->> 'months')::integer, 1);
    select case when plan = v_plan and subscription_end is not null and subscription_end > now() then subscription_end else now() end
      into v_base from public.profiles where id = pay.user_id;
    v_end := v_base + make_interval(months => v_months);
    update public.profiles set plan = v_plan, subscription_end = v_end where id = pay.user_id;

    if coalesce(pay.ref ->> 'store_card', '') = 'true' and coalesce(p_utoken, '') <> '' then
      insert into public.billing_profiles (user_id, utoken, plan, auto_renew, fail_count)
      values (pay.user_id, p_utoken, v_plan, true, 0)
      on conflict (user_id) do update
        set utoken = excluded.utoken, plan = excluded.plan, auto_renew = true, fail_count = 0, updated_at = now();
    else
      -- kartı yeniden kaydetmediyse mevcut yenileme kaydı yeni planı izlesin
      update public.billing_profiles set plan = v_plan, fail_count = 0, updated_at = now() where user_id = pay.user_id;
    end if;
  elsif pay.kind = 'gift' then
    update public.gift_orders
       set status = 'paid'
     where user_id = pay.user_id
       and status = 'selected'
       and id in (select (jsonb_array_elements_text(pay.ref -> 'order_ids'))::uuid);
  end if;

  update public.payments set status = 'paid', paid_at = now() where id = pay.id;
  return 'paid';
end;
$$;
revoke all on function public.paytr_fulfill(text, boolean, integer, text, text) from public, anon, authenticated;
grant execute on function public.paytr_fulfill(text, boolean, integer, text, text) to service_role;

create or replace function public.expire_stale_payments()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  p record;
  n integer := 0;
begin
  for p in
    select merchant_oid from public.payments
     where status = 'pending' and callback_fields = '' and created_at < now() - interval '48 hours'
  loop
    -- paytr_fulfill üzerinden: otomatik yenileme denemesiyse başarısızlık sayacı da işler
    perform public.paytr_fulfill(p.merchant_oid, false, 0, 'stale_no_callback');
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.expire_stale_payments() from public, anon, authenticated;
grant execute on function public.expire_stale_payments() to service_role;

do $$
declare
  jid bigint;
begin
  select jobid into jid from cron.job where jobname = 'willtoyou-expire';
  if jid is not null then
    perform cron.alter_job(jid, command := 'select public.expire_subscriptions(); select public.expire_stale_payments();');
  end if;
end $$;

-- 3) Test kaydı (yalnızca mesajı boş olan kayıtlar; gerçek hata kaydı mesajsız olamaz)
delete from public.client_errors where message = '' and stack = '';
