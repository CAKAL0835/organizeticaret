-- İlanlara kategori ekler. Mevcut ilanlar "diger" kategorisine alınır.
alter table public.listings
  add column if not exists category text not null default 'diger'
  check (category in ('telefon', 'otomobil', 'motosiklet', 'konut', 'elektronik', 'ev-yasam', 'spor', 'moda', 'diger'));

create index if not exists listings_category_idx on public.listings (category);
