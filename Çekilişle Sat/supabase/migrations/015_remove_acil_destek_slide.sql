-- 015: "Acil Destek" slaytını tamamen kaldırır (Çekilişle Sat ile ilgisi yok). Tekrar çalıştırmak zararsızdır.
-- Kalan slaytlar 0'dan başlayarak yeniden sıralanır; böylece "Çekilişle Sat yayında" slaytı ilk sırada görünür.

delete from public.home_slides where title ilike '%acil destek%' or body ilike '%acil destek%';

with ordered as (
  select id, row_number() over (order by position, created_at) - 1 as pos from public.home_slides
)
update public.home_slides h set position = o.pos from ordered o where h.id = o.id;

-- Kontrol: kalan slaytlar
select title, position, is_active from public.home_slides order by position;
