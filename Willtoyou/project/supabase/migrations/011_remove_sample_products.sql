-- Örnek (yer tutucu) ürünler kaldırılır; ürünleri yalnızca yönetici paneli ekler.
delete from public.gift_products
where is_sample = true
  and not exists (select 1 from public.gift_orders o where o.product_id = gift_products.id);
