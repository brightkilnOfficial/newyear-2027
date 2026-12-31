-- New Year 2027 surprise creator schema.
-- Apply in Supabase SQL Editor or with: supabase db push

create extension if not exists pgcrypto;

create table if not exists public.surprises (
  id uuid primary key default gen_random_uuid(),
  recipient_name text not null
    check (char_length(btrim(recipient_name)) between 1 and 40),
  sender_name text
    check (sender_name is null or char_length(btrim(sender_name)) <= 40),
  message text
    check (message is null or char_length(message) <= 300),
  status text not null default 'draft'
    check (status in ('draft', 'active', 'expired')),
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

create table if not exists public.surprise_photos (
  id uuid primary key default gen_random_uuid(),
  surprise_id uuid not null
    references public.surprises(id) on delete cascade,
  cloudinary_public_id text not null unique
    check (cloudinary_public_id like 'newyear-surprises/%'),
  secure_url text not null
    check (secure_url like 'https://res.cloudinary.com/%'),
  position integer not null
    check (position between 1 and 5),
  created_at timestamptz not null default now(),
  unique (surprise_id, position)
);

create index if not exists surprises_created_at_idx
  on public.surprises (created_at desc);
create index if not exists surprises_status_idx
  on public.surprises (status);
create index if not exists surprise_photos_surprise_id_idx
  on public.surprise_photos (surprise_id);

-- A surprise cannot become active unless all five photo rows exist.
create or replace function public.validate_active_surprise()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'active'
     and (select count(*) from public.surprise_photos where surprise_id = new.id) <> 5 then
    raise exception 'A surprise must have exactly five photos before becoming active';
  end if;
  return new;
end;
$$;

drop trigger if exists surprises_active_requires_five_photos on public.surprises;
create trigger surprises_active_requires_five_photos
  before insert or update of status on public.surprises
  for each row
  execute function public.validate_active_surprise();

-- Once active, photo records cannot be altered or removed.
create or replace function public.prevent_active_photo_changes()
returns trigger
language plpgsql
as $$
declare
  v_status text;
begin
  select status into v_status
  from public.surprises
  where id = case when tg_op = 'DELETE' then old.surprise_id else new.surprise_id end;
  if v_status = 'active' then
    raise exception 'Photos of an active surprise cannot be modified';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists surprise_photos_lock_after_active on public.surprise_photos;
create trigger surprise_photos_lock_after_active
  before update or delete on public.surprise_photos
  for each row
  execute function public.prevent_active_photo_changes();

-- Atomic creation: insert draft, all five photos, then activate in one transaction.
-- Only the server's service_role may call this; anon/authenticated have no write access.
create or replace function public.create_surprise(
  p_recipient_name text,
  p_sender_name text,
  p_message text,
  p_photos jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_item jsonb;
  v_position integer;
begin
  if p_recipient_name is null or char_length(btrim(p_recipient_name)) not between 1 and 40 then
    raise exception 'Invalid recipient name';
  end if;
  if jsonb_typeof(p_photos) <> 'array' or jsonb_array_length(p_photos) <> 5 then
    raise exception 'Exactly five photos are required';
  end if;

  insert into public.surprises (recipient_name, sender_name, message, status)
  values (
    btrim(p_recipient_name),
    nullif(btrim(p_sender_name), ''),
    nullif(p_message, ''),
    'draft'
  )
  returning id into v_id;

  for v_position in 1..5 loop
    v_item := p_photos -> (v_position - 1);
    insert into public.surprise_photos
      (surprise_id, cloudinary_public_id, secure_url, position)
    values (
      v_id,
      v_item ->> 'publicId',
      v_item ->> 'secureUrl',
      v_position
    );
  end loop;

  update public.surprises set status = 'active' where id = v_id;
  return v_id;
end;
$$;

alter table public.surprises enable row level security;
alter table public.surprise_photos enable row level security;

-- Private-by-link: anon/authenticated have NO direct table access (read or write).
-- Only the server's service_role may write, and only the scoped RPC below may read.
drop policy if exists "Active surprises are publicly readable" on public.surprises;
drop policy if exists "Photos of active surprises are publicly readable" on public.surprise_photos;
revoke all on public.surprises, public.surprise_photos from anon, authenticated;
grant all on public.surprises, public.surprise_photos to service_role;

-- Narrowly scoped public read: returns only the one active, unexpired, complete
-- surprise requested by UUID, with its five photos in position order.
create or replace function public.get_active_surprise(p_id uuid)
returns table (
  recipient_name text,
  sender_name text,
  message text,
  expires_at timestamptz,
  photo_1_url text,
  photo_2_url text,
  photo_3_url text,
  photo_4_url text,
  photo_5_url text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_surprise public.surprises%rowtype;
  v_positions integer[];
  v_urls text[];
begin
  if p_id is null then
    return;
  end if;

  select * into v_surprise
  from public.surprises s
  where s.id = p_id
    and s.status = 'active'
    and (s.expires_at is null or s.expires_at > now());
  if not found then
    return;
  end if;

  select array_agg(p.position order by p.position),
         array_agg(p.secure_url order by p.position)
  into v_positions, v_urls
  from public.surprise_photos p
  where p.surprise_id = p_id;
  if v_positions is distinct from array[1, 2, 3, 4, 5] then
    return;
  end if;

  return query select
    v_surprise.recipient_name,
    v_surprise.sender_name,
    v_surprise.message,
    v_surprise.expires_at,
    v_urls[1],
    v_urls[2],
    v_urls[3],
    v_urls[4],
    v_urls[5];
end;
$$;

revoke all on function public.create_surprise(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_surprise(text, text, text, jsonb) to service_role;

revoke all on function public.get_active_surprise(uuid) from public, anon, authenticated;
grant execute on function public.get_active_surprise(uuid) to anon;
