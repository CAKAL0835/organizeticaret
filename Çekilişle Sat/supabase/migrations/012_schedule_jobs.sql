-- 012: Zamanlayıcılar (pg_cron + pg_net). 011 ve auto-draw fonksiyonu yüklendikten SONRA çalıştırın. Tekrar çalıştırmak zararsızdır.
--  - her dakika: auto-draw fonksiyonunu çağırır (zamanı gelen çekilişleri yapar)
--  - her 5 dakikada: biletler tükenen çekilişleri duyurur, süresi dolan ilanları kapatıp iade kaydı açar

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule(jobid) from cron.job where jobname in ('listing-lifecycle', 'auto-draw');

select cron.schedule('listing-lifecycle', '*/5 * * * *', $$select public.process_listing_lifecycle()$$);

select cron.schedule(
  'auto-draw',
  '* * * * *',
  $$select net.http_post(
      url := 'https://uxgkgrmxnidxlwotefgp.supabase.co/functions/v1/auto-draw',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := '{}'::jsonb
    )$$
);

-- Kontrol: select jobname, schedule, active from cron.job;
