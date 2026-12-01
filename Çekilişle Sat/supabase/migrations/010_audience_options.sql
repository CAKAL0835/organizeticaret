-- 010: Hedefli bildirim iyileştirmeleri: yazım farklarını (İzmir / Izmir / izmir) tolere eden eşleşme ve
-- yönetici için "mevcut değerler" listesi (seçmeli liste). 009 önce çalışmış olmalı. Tekrar çalıştırmak zararsızdır.

-- Metni karşılaştırma için sadeleştirir: küçük harf, Türkçe/Fransızca aksanlar kaldırılır.
create or replace function public.norm_text(t text)
returns text
language sql
immutable
as $$
  select lower(translate(trim(coalesce(t, '')),
                         'İıŞşĞğÜüÖöÇçÉéÈèÊêÀàÂâÎîÔôÛû',
                         'iissgguuoocceeeeeeaaaaiioouu'))
$$;

-- Hedef kitle sayısı
create or replace function public.admin_notification_audience(p_country text, p_region text, p_city text, p_gender text)
returns int
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n int;
begin
  if not public.is_admin() then
    raise exception 'yetkisiz';
  end if;
  select count(*) into n
    from public.profiles p
   where p.is_active
     and (nullif(trim(p_country), '') is null or upper(p.country) = upper(trim(p_country)))
     and (nullif(trim(p_region), '') is null or public.norm_text(p.region) = public.norm_text(p_region))
     and (nullif(trim(p_city), '') is null or public.norm_text(p.city) = public.norm_text(p_city))
     and (nullif(trim(p_gender), '') is null or p.gender = trim(p_gender));
  return n;
end;
$$;

revoke all on function public.admin_notification_audience(text, text, text, text) from public, anon;
grant execute on function public.admin_notification_audience(text, text, text, text) to authenticated;

-- Gönderim
create or replace function public.admin_send_notification(p_title text, p_body text, p_country text, p_region text, p_city text, p_gender text)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
  v_filtered boolean;
begin
  if not public.is_admin() then
    raise exception 'yetkisiz';
  end if;
  if coalesce(trim(p_title), '') = '' or coalesce(trim(p_body), '') = '' then
    raise exception 'başlık ve metin boş olamaz';
  end if;
  if length(p_title) > 120 or length(p_body) > 2000 then
    raise exception 'başlık en fazla 120, metin en fazla 2000 karakter olabilir';
  end if;

  v_filtered := nullif(trim(p_country), '') is not null or nullif(trim(p_region), '') is not null
             or nullif(trim(p_city), '') is not null or nullif(trim(p_gender), '') is not null;

  if not v_filtered then
    insert into public.notifications (user_id, title, body, created_by) values (null, trim(p_title), trim(p_body), auth.uid());
    select count(*) into v_count from public.profiles where is_active;
  else
    insert into public.notifications (user_id, title, body, created_by)
    select p.id, trim(p_title), trim(p_body), auth.uid()
      from public.profiles p
     where p.is_active
       and (nullif(trim(p_country), '') is null or upper(p.country) = upper(trim(p_country)))
       and (nullif(trim(p_region), '') is null or public.norm_text(p.region) = public.norm_text(p_region))
       and (nullif(trim(p_city), '') is null or public.norm_text(p.city) = public.norm_text(p_city))
       and (nullif(trim(p_gender), '') is null or p.gender = trim(p_gender));
    get diagnostics v_count = row_count;
  end if;

  insert into public.audit_log (actor_id, action, entity, details)
  values (auth.uid(), 'notification_sent', 'notifications',
          jsonb_build_object('title', trim(p_title), 'country', p_country, 'region', p_region, 'city', p_city, 'gender', p_gender, 'recipients', v_count));
  return v_count;
end;
$$;

revoke all on function public.admin_send_notification(text, text, text, text, text, text) from public, anon;
grant execute on function public.admin_send_notification(text, text, text, text, text, text) to authenticated;

-- Seçmeli liste için: kullanıcıların girdiği ülke / bölge / şehir değerleri ve kaç kişi olduğu, cinsiyet dağılımı.
create or replace function public.admin_audience_options()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'yetkisiz';
  end if;
  return jsonb_build_object(
    'total', (select count(*) from public.profiles where is_active),
    'countries', coalesce((select jsonb_agg(jsonb_build_object('v', v, 'n', n) order by n desc, v)
                             from (select upper(country) as v, count(*) as n from public.profiles
                                    where is_active and country is not null group by upper(country) order by n desc limit 60) c), '[]'::jsonb),
    'regions', coalesce((select jsonb_agg(jsonb_build_object('v', v, 'n', n) order by n desc, v)
                           from (select min(trim(region)) as v, count(*) as n from public.profiles
                                  where is_active and nullif(trim(region), '') is not null group by public.norm_text(region) order by n desc limit 60) r), '[]'::jsonb),
    'cities', coalesce((select jsonb_agg(jsonb_build_object('v', v, 'n', n) order by n desc, v)
                          from (select min(trim(city)) as v, count(*) as n from public.profiles
                                 where is_active and nullif(trim(city), '') is not null group by public.norm_text(city) order by n desc limit 60) c), '[]'::jsonb),
    'female', (select count(*) from public.profiles where is_active and gender = 'female'),
    'male', (select count(*) from public.profiles where is_active and gender = 'male')
  );
end;
$$;

revoke all on function public.admin_audience_options() from public, anon;
grant execute on function public.admin_audience_options() to authenticated;
