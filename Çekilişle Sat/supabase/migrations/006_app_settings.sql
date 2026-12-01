-- 006: Yönetim panelinden değiştirilebilen uygulama ayarları (tek tablo, anahtar/değer).
-- Supabase Dashboard > SQL Editor içinde bir kez çalıştırın (tekrar çalıştırmak zararsızdır).
-- NOT: Bu tablo herkese açık okunur; gizli bilgi (anahtar, şifre) KOYMAYIN.

create table if not exists public.app_settings (
  key text primary key,
  value text not null default '',
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);
create index if not exists app_settings_updated_by_idx on public.app_settings (updated_by);

alter table public.app_settings enable row level security;

drop policy if exists "app_settings_select_all" on public.app_settings;
create policy "app_settings_select_all" on public.app_settings for select using (true);

drop policy if exists "app_settings_insert_admin" on public.app_settings;
create policy "app_settings_insert_admin" on public.app_settings for insert with check (public.is_admin());

drop policy if exists "app_settings_update_admin" on public.app_settings;
create policy "app_settings_update_admin" on public.app_settings for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "app_settings_delete_admin" on public.app_settings;
create policy "app_settings_delete_admin" on public.app_settings for delete using (public.is_admin());

-- Varsayılan değerler (boş bırakılan sayfa metinleri uygulamadaki yerleşik metni kullanır)
insert into public.app_settings (key, value) values
  ('fx_margin_percent', '0'),
  ('max_tickets_per_order', '100'),
  ('maintenance_mode', '0'),
  ('maintenance_message', 'Uygulama kısa süreli bakımda. Lütfen daha sonra tekrar deneyin.'),
  ('contact_email', 'info@organizeticaret.com'),
  ('home_banner_title', 'Hayalindeki ürün sana çok yakın!'),
  ('home_banner_text', 'Bilet al, çekilişe katıl, şansını dene.'),
  ('warning_title', 'Önemli Bilgilendirme'),
  ('warning_message', 'Alacağınız tüm biletler, satacağınız tüm ürünler, Çekilişle Sat uygulaması sahibi, Organize Ticaret AŞ. aracılığı ile her iki tarafın da zarar görmeyeceği şekilde çekilişe çıkmaktadır. Çekilişi yapılmayan ürün için alınan bilet ücretleri eksiksiz iade edilir, Çekilişi yapılan ürünler sağlıklı teslim edildikten 3 gün sonra ürün sahibine ödemesi yapılır. Önemli not: çekilişe konan ürünün ücreti resmi sahibinin ya da noter vekaleti ile vekilin hesabına gönderilir.'),
  ('page_privacy', ''),
  ('page_terms', ''),
  ('page_how', ''),
  ('page_about', '')
on conflict (key) do nothing;

-- Sipariş oluştururken bakım modu ve bilet limiti ayarlardan okunur.
create or replace function public.create_order(p_listing_id uuid, p_quantity int)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_listing public.listings%rowtype;
  v_order_id uuid;
  v_max int;
  v_maint text;
begin
  if auth.uid() is null then
    raise exception 'giriş yapmalısınız';
  end if;
  if not exists (select 1 from public.profiles where id = auth.uid() and is_active) then
    raise exception 'hesabınız askıya alınmış';
  end if;

  select value into v_maint from public.app_settings where key = 'maintenance_mode';
  if coalesce(v_maint, '0') = '1' then
    raise exception '%', coalesce(nullif((select value from public.app_settings where key = 'maintenance_message'), ''), 'Uygulama bakımda');
  end if;

  select case when value ~ '^[0-9]{1,4}$' then value::int end into v_max
    from public.app_settings where key = 'max_tickets_per_order';
  v_max := least(greatest(coalesce(v_max, 100), 1), 1000);

  if p_quantity is null or p_quantity < 1 or p_quantity > v_max then
    raise exception 'bilet adedi 1 ile % arasında olmalı', v_max;
  end if;

  select * into v_listing from public.listings where id = p_listing_id;
  if not found or v_listing.status <> 'active' then
    raise exception 'bu çekiliş şu an bilet satışına açık değil';
  end if;
  if v_listing.seller_id = auth.uid() then
    raise exception 'kendi ilanınızdan bilet alamazsınız';
  end if;
  if v_listing.total_tickets - v_listing.tickets_sold < p_quantity then
    raise exception 'yeterli bilet kalmadı';
  end if;

  insert into public.orders (user_id, listing_id, quantity, amount)
  values (auth.uid(), p_listing_id, p_quantity, v_listing.ticket_price * p_quantity)
  returning id into v_order_id;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(uuid, int) from public, anon;
grant execute on function public.create_order(uuid, int) to authenticated;
