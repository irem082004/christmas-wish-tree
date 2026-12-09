-- Christmas Wish Tree — 3D Digital Time Capsule
-- Supabase Schema, Strict Privacy View, Owner RLS Policies, Storage, Realtime & Cron Setup

-- 1. Core wishes table (strictly private contents + Digital Time Capsule fields)
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  wish_text text not null check (char_length(trim(wish_text)) > 0 and char_length(wish_text) <= 1200),
  font_style text not null default 'calligraphy',
  photo_url text,
  ornament_type text not null default 'bauble',
  ornament_color text not null default 'crimson_red',
  slot_index integer not null unique check (slot_index >= 1 and slot_index <= 1000),
  owner_email text,
  unlock_at timestamptz,
  is_notified boolean not null default false,
  created_at timestamptz not null default now()
);

-- Safe idempotent migration for existing installations
alter table public.wishes add column if not exists owner_email text;
alter table public.wishes add column if not exists unlock_at timestamptz;
alter table public.wishes add column if not exists is_notified boolean not null default false;

create index if not exists idx_wishes_owner_email on public.wishes (lower(owner_email));
create index if not exists idx_wishes_due_delivery
  on public.wishes (unlock_at)
  where owner_email is not null and is_notified = false;

-- 2. Strict privacy view exposing ONLY visual ornament fields
-- Never exposes wish_text, photo_url, owner_email, or unlock_at!
create or replace view public.public_ornaments as
select
  id,
  ornament_type,
  ornament_color,
  slot_index,
  created_at
from public.wishes;

-- 3. Row-Level Security (RLS)
alter table public.wishes enable row level security;

-- Allow anonymous & authenticated visitors to hang a new wish
drop policy if exists "Anyone can hang a wish" on public.wishes;
create policy "Anyone can hang a wish"
  on public.wishes
  for insert
  to anon, authenticated
  with check (slot_index >= 1 and slot_index <= 1000);

-- Secure RPC to seal an unclaimed wish without requiring public UPDATE privileges on wishes
create or replace function public.seal_wish(
  p_slot_index integer,
  p_owner_email text,
  p_unlock_at timestamptz
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.wishes
  set
    owner_email = lower(trim(p_owner_email)),
    unlock_at = p_unlock_at
  where slot_index = p_slot_index
    and owner_email is null;
end;
$$;

grant execute on function public.seal_wish(integer, text, timestamptz) to anon, authenticated;

-- Authenticated owners can ONLY read their own wishes matching their verified JWT email
-- Anonymous users remain strictly blocked from SELECT on public.wishes!
drop policy if exists "Owners can view their own wishes" on public.wishes;
create policy "Owners can view their own wishes"
  on public.wishes
  for select
  to authenticated
  using (lower(owner_email) = lower(auth.jwt() ->> 'email'));

grant select on public.public_ornaments to anon, authenticated;
grant insert on public.wishes to anon, authenticated;
grant select on public.wishes to authenticated;

-- 4. Enable Realtime INSERT broadcast on public.wishes
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'wishes'
  ) then
    alter publication supabase_realtime add table public.wishes;
  end if;
end $$;

-- 5. Private storage bucket for optional wish photos
insert into storage.buckets (id, name, public)
values ('wish-photos', 'wish-photos', false)
on conflict (id) do nothing;

-- Allow visitors to upload private photos to wish-photos
drop policy if exists "Anyone can upload private wish photos" on storage.objects;
create policy "Anyone can upload private wish photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'wish-photos');

-- Allow authenticated owners to generate signed URLs ONLY for their own wish photos
drop policy if exists "Owners can read their own private wish photos" on storage.objects;
create policy "Owners can read their own private wish photos"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'wish-photos'
    and exists (
      select 1
      from public.wishes w
      where w.photo_url = name
        and lower(w.owner_email) = lower(auth.jwt() ->> 'email')
    )
  );

-- 6. Daily Cron Schedule (Optional — run after deploying `deliver-time-capsules` Edge Function)
-- Requires pg_cron and pg_net extensions enabled in Supabase Dashboard -> Database -> Extensions.
-- Replace <PROJECT_REF> and <CRON_SECRET_OR_SERVICE_ROLE_KEY> before running:
/*
select cron.schedule(
  'deliver-christmas-time-capsules-daily',
  '0 9 * * *', -- Every day at 09:00 UTC
  $$
  select net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/deliver-time-capsules',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer <CRON_SECRET_OR_SERVICE_ROLE_KEY>'
    ),
    body := '{}'::jsonb
  ) as request_id;
  $$
);
*/
