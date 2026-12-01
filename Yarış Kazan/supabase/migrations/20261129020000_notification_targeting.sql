-- Hedefli bildirim: şehir, cinsiyet, yaş aralığı filtresi veya tek tek seçilen kullanıcılar.
-- Filtreler birlikte uygulanır (VE); boş bırakılan filtre herkesi kapsar.
alter table public.notifications
  add column if not exists target_gender text check (target_gender is null or target_gender in ('male', 'female')),
  add column if not exists target_min_age int check (target_min_age is null or target_min_age >= 0),
  add column if not exists target_max_age int check (target_max_age is null or target_max_age >= 0),
  add column if not exists target_user_ids uuid[]; -- doluysa yalnızca bu kişiler görür

-- Kullanıcı yalnızca kendisine uyan bildirimleri okuyabilir (filtre sunucuda uygulanır)
drop policy if exists "notifications_read" on public.notifications;
create policy "notifications_read" on public.notifications for select using (
  public.is_admin()
  or (
    auth.uid() is not null
    and (target_user_ids is null or auth.uid() = any (target_user_ids))
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and (target_city is null or lower(p.city) = lower(target_city))
        and (target_gender is null or p.gender = target_gender)
        and (target_min_age is null or p.age >= target_min_age)
        and (target_max_age is null or p.age <= target_max_age)
    )
  )
);
