-- WillToYou 010: yeni yönetici işlevleri anonim çağrıya kapalı (diğer admin_* işlevleriyle aynı)
revoke execute on function public.admin_gift_orders(text, integer) from public, anon;
revoke execute on function public.admin_set_gift_status(uuid, text) from public, anon;
