-- Additive schema for the public website and administration portal.
create or replace function public.is_avyan_admin()
returns boolean language sql stable security definer
set search_path = public, pg_temp as $$
  select exists (select 1 from public.admin_members where user_id = auth.uid());
$$;
revoke all on function public.is_avyan_admin() from public;
grant execute on function public.is_avyan_admin() to anon, authenticated;

create table public.property_content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('room','plan','terms','facility','media','section','form','settings','contact','faq')),
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object'),
  position integer not null default 0,
  published boolean not null default false,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  unique(kind, slug)
);
alter table public.property_content enable row level security;
revoke all on public.property_content from anon, authenticated;
grant select on public.property_content to anon, authenticated;
grant insert, update, delete on public.property_content to authenticated;
create policy "Published content" on public.property_content for select
  using (published or public.is_avyan_admin());
create policy "Admin content insert" on public.property_content for insert to authenticated
  with check (public.is_avyan_admin());
create policy "Admin content update" on public.property_content for update to authenticated
  using (public.is_avyan_admin()) with check (public.is_avyan_admin());
create policy "Admin content delete" on public.property_content for delete to authenticated
  using (public.is_avyan_admin());
create or replace function public.save_property_prices(p_items jsonb)
returns void language plpgsql security invoker set search_path = public, pg_temp as $$
declare entry jsonb;
begin
  if not public.is_avyan_admin() or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 100 then
    raise exception 'Invalid price update';
  end if;
  for entry in select value from jsonb_array_elements(p_items) loop
    if (entry->>'min')::bigint < 0 or (entry->>'max')::bigint < (entry->>'min')::bigint
      or (entry->>'max')::bigint > 100000000 then raise exception 'Invalid price'; end if;
    update public.property_content set data = jsonb_set(jsonb_set(data,'{min}',entry->'min'),'{max}',entry->'max'),
      version = version + 1, updated_at = now()
      where kind = 'plan' and slug = entry->>'slug' and version = (entry->>'version')::integer;
    if not found then raise exception 'Price changed; reload and try again'; end if;
  end loop;
end;
$$;
revoke all on function public.save_property_prices(jsonb) from public;
grant execute on function public.save_property_prices(jsonb) to authenticated;

create table public.property_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  type text not null check (type ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 8 and 20),
  answers jsonb not null default '{}' check (jsonb_typeof(answers) = 'object'),
  status text not null default 'new' check (status in ('new','contacted','confirmed','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.property_requests enable row level security;
revoke all on public.property_requests from anon, authenticated;
grant select on public.property_requests to authenticated;
grant update (status, updated_at) on public.property_requests to authenticated;
create policy "Read own or admin requests" on public.property_requests for select to authenticated
  using (user_id = auth.uid() or public.is_avyan_admin());
create policy "Admin update requests" on public.property_requests for update to authenticated
  using (public.is_avyan_admin()) with check (public.is_avyan_admin());
create index on public.property_requests(user_id, created_at desc);
create index on public.property_requests(phone, created_at desc);
create table public.property_request_notes (
  request_id uuid primary key references public.property_requests(id) on delete cascade,
  note text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.property_request_notes enable row level security;
revoke all on public.property_request_notes from anon, authenticated;
grant select, insert, update on public.property_request_notes to authenticated;
create policy "Admin manages notes" on public.property_request_notes for all to authenticated
  using (public.is_avyan_admin()) with check (public.is_avyan_admin());

create or replace function public.submit_property_request(p_type text, p_answers jsonb)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_name text := trim(coalesce(p_answers->>'name',''));
  v_phone text := regexp_replace(coalesce(p_answers->>'phone',''), '[^0-9]', '', 'g');
  v_id uuid;
begin
  if not exists (select 1 from public.property_content where kind = 'form' and slug = p_type and published)
    or jsonb_typeof(p_answers) <> 'object'
    or char_length(p_answers::text) > 12000 or char_length(v_name) not between 1 and 120
    or char_length(v_phone) not between 10 and 15 then
    raise exception 'Invalid request';
  end if;
  perform pg_advisory_xact_lock(hashtext(v_phone));
  if (select count(*) from public.property_requests where phone = v_phone
      and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'Request limit reached';
  end if;
  insert into public.property_requests(user_id,type,name,phone,answers)
    values (auth.uid(),p_type,v_name,v_phone,p_answers) returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.submit_property_request(text,jsonb) from public;
grant execute on function public.submit_property_request(text,jsonb) to anon, authenticated;

create table public.property_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  created_at timestamptz not null default now()
);
alter table public.property_profiles enable row level security;
revoke all on public.property_profiles from anon, authenticated;
grant select on public.property_profiles to authenticated;
create policy "Admin reads profiles" on public.property_profiles for select to authenticated
  using (public.is_avyan_admin() or user_id = auth.uid());
create or replace function public.sync_property_profile()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.property_profiles(user_id,email,name,created_at) values (new.id,new.email,new.raw_user_meta_data->>'full_name',new.created_at)
    on conflict(user_id) do update set email = excluded.email, name = excluded.name;
  return new;
end;
$$;
revoke all on function public.sync_property_profile() from public;
create trigger sync_property_profile after insert or update of email, raw_user_meta_data on auth.users
  for each row execute function public.sync_property_profile();
insert into public.property_profiles(user_id,email,name,created_at)
  select id,email,raw_user_meta_data->>'full_name',created_at from auth.users on conflict(user_id) do nothing;

create table public.property_visits (
  day date primary key,
  views bigint not null default 0
);
alter table public.property_visits enable row level security;
revoke all on public.property_visits from anon, authenticated;
grant select on public.property_visits to authenticated;
create policy "Admin reads visits" on public.property_visits for select to authenticated
  using (public.is_avyan_admin());
create or replace function public.record_property_visit()
returns void language sql security definer set search_path = public, pg_temp as $$
  insert into public.property_visits(day,views) values ((now() at time zone 'Asia/Kolkata')::date,1)
  on conflict(day) do update set views = public.property_visits.views + 1;
$$;
revoke all on function public.record_property_visit() from public;
grant execute on function public.record_property_visit() to anon, authenticated;
create table public.property_page_views (
  day date not null,
  page text not null check (page in ('Home','Rooms','Facilities','Gallery','Location','About','Plans','FAQ','Forms')),
  views bigint not null default 0,
  primary key(day,page)
);
alter table public.property_page_views enable row level security;
revoke all on public.property_page_views from anon, authenticated;
grant select on public.property_page_views to authenticated;
create policy "Admin reads page views" on public.property_page_views for select to authenticated using (public.is_avyan_admin());
create or replace function public.record_property_page_view(p_page text)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if p_page not in ('Home','Rooms','Facilities','Gallery','Location','About','Plans','FAQ','Forms') then return; end if;
  insert into public.property_page_views(day,page,views) values ((now() at time zone 'Asia/Kolkata')::date,p_page,1)
  on conflict(day,page) do update set views = public.property_page_views.views + 1;
end;
$$;
revoke all on function public.record_property_page_view(text) from public;
grant execute on function public.record_property_page_view(text) to anon, authenticated;

insert into public.property_content(kind,slug,data,position,published) values
('settings','property','{"name":"Avyan Residency","category":"PG & Hostel","install":true}',0,true),
('contact','location','{"address":"House 27, G Block, Alpha 2","city":"Greater Noida, UP 201310","pin":"28.4780216217041,77.51664733886719","phone":"7088565919","secondPhone":"9719946669"}',0,true),
('room','double-sharing','{"name":"Double sharing","description":"Two people per room","plan":"double-monthly","cover":"/media/photo-01.jpeg"}',0,true),
('room','triple-sharing','{"name":"Triple sharing","description":"3-sharing available","plan":"triple-monthly","cover":""}',1,true),
('plan','double-monthly','{"name":"Double sharing","room":"double-sharing","cycle":"monthly","min":15000,"max":16000,"inclusions":"All other facilities included"}',0,true),
('plan','triple-monthly','{"name":"Triple sharing","room":"triple-sharing","cycle":"monthly","min":13500,"max":14000,"inclusions":"All other facilities included"}',1,true),
('plan','double-yearly','{"name":"Double sharing","room":"double-sharing","cycle":"yearly","min":180000,"max":180000,"inclusions":"All facilities, electricity and services included"}',2,true),
('terms','charges','{"moveIn":"1 month’s rent + 1 month’s security","electricity":"Charged separately","monthly":"All included","yearly":"All facilities, electricity and services"}',0,true)
on conflict(kind,slug) do nothing;
insert into public.property_content(kind,slug,data,position,published)
select 'facility', slug, jsonb_build_object('name',name), ord, true from (values
('3-meals-a-day','3 meals a day',0),('ac','AC',1),('geyser','Geyser',2),('almirah','Almirah',3),
('study-table','Study table',4),('cctv-cameras','CCTV cameras',5),('parking','Parking',6),('college-service','College service',7)
) as f(slug,name,ord) on conflict(kind,slug) do nothing;
insert into public.property_content(kind,slug,data,position,published)
select 'media','photo-'||lpad(n::text,2,'0'),
  jsonb_build_object('name','Photo '||n,'type','photo','url','/media/photo-'||lpad(n::text,2,'0')||'.jpeg','destination','gallery','caption',''),
  array_position(array[1,11,6,10,3,12,4,13,15,2,5,9,14,7,8],n)-1,true
from generate_series(1,15) n on conflict(kind,slug) do nothing;
insert into public.property_content(kind,slug,data,position,published)
select 'media','video-'||lpad(n::text,2,'0'),
  jsonb_build_object('name','Video '||n,'type','video','url','/media/video-'||lpad(n::text,2,'0')||'.mp4',
  'poster','/media/video-'||lpad(n::text,2,'0')||'.webp','destination','gallery','caption',''),n+14,true
from generate_series(1,8) n on conflict(kind,slug) do nothing;
insert into public.property_content(kind,slug,data,position,published)
select 'section',slug,jsonb_build_object('name',name,'text',body),ord,true from (values
('home-banner','Alpha 2, Greater Noida','House 27, G Block, Alpha 2',0),
('rooms','Room listings','Double and triple sharing available.',1),
('plans','Rent plans','Monthly and yearly hostel plans.',2),
('gallery','Photo & video gallery','Inside the PG',3),
('facilities','Facilities','Included facilities',4),
('about','About our PG','Our PG & hostel is in G Block, Alpha 2.',5),
('location','Location & contact','House 27, G Block, Alpha 2',6),
('faq','Common questions','Rent, facilities and visits',7),
('forms','Enquiry & visit forms','Room enquiries and visit requests',8)
) as s(slug,name,body,ord) on conflict(kind,slug) do nothing;
insert into public.property_content(kind,slug,data,position,published)
select 'faq',slug,jsonb_build_object('name',name,'text',body),ord,true from (values
('rent','How much is monthly rent?','Double sharing ₹15,000–16,000. Triple sharing ₹13,500–14,000.',0),
('charges','What else will I pay?','Monthly: one month’s security, power extra. Yearly: electricity and services included.',1),
('visit','Can I see the room first?','Choose a date and send a visit request. Wait for confirmation before travelling.',2),
('location','Where is the PG?','House 27, G Block, Alpha 2, Greater Noida, UP 201310',3)
) as f(slug,name,body,ord) on conflict(kind,slug) do nothing;
insert into public.property_content(kind,slug,data,position,published) values
('form','enquiry','{"name":"Room enquiry","fields":[{"key":"name","label":"Full name","type":"text","required":true},{"key":"phone","label":"Mobile number","type":"tel","required":true},{"key":"plan","label":"Rent plan","type":"plan","required":true},{"key":"date","label":"Move-in date","type":"date","required":false},{"key":"message","label":"Message","type":"textarea","required":false}]}',0,true),
('form','visit','{"name":"Visit request","fields":[{"key":"name","label":"Full name","type":"text","required":true},{"key":"phone","label":"Mobile number","type":"tel","required":true},{"key":"plan","label":"Rent plan","type":"plan","required":true},{"key":"date","label":"Preferred visit date","type":"date","required":true},{"key":"message","label":"Message","type":"textarea","required":false}]}',1,true)
on conflict(kind,slug) do nothing;
