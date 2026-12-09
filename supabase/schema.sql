-- Christmas Wish Tree — Supabase Schema, Privacy View, Storage & Realtime Setup
-- Run in your Supabase SQL Editor if these objects do not already exist.

-- 1. Core wishes table (strictly private contents)
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  wish_text text not null check (char_length(trim(wish_text)) > 0 and char_length(wish_text) <= 1200),
  font_style text not null default 'calligraphy',
  photo_url text,
  ornament_type text not null default 'bauble',
  ornament_color text not null default 'crimson_red',
  slot_index integer not null unique check (slot_index >= 1 and slot_index <= 1000),
  created_at timestamptz not null default now()
);

-- 2. Strict privacy view exposing ONLY visual ornament fields (never wish_text or photo_url)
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

-- Allow anonymous visitors to insert new wishes
drop policy if exists "Anyone can hang a wish" on public.wishes;
create policy "Anyone can hang a wish"
  on public.wishes
  for insert
  to anon, authenticated
  with check (slot_index >= 1 and slot_index <= 1000);

-- Note: No public SELECT policy on public.wishes so raw wish_text/photo_url cannot be read directly!
-- Grant SELECT exclusively on the public_ornaments view (runs with owner privileges by default in Postgres).
grant select on public.public_ornaments to anon, authenticated;
grant insert on public.wishes to anon, authenticated;

-- 4. Enable Realtime INSERT broadcast on public.wishes
alter publication supabase_realtime add table public.wishes;

-- 5. Private storage bucket for optional wish photos
insert into storage.buckets (id, name, public)
values ('wish-photos', 'wish-photos', false)
on conflict (id) do nothing;

-- Allow visitors to upload private photos to wish-photos without allowing public reads/listings
drop policy if exists "Anyone can upload private wish photos" on storage.objects;
create policy "Anyone can upload private wish photos"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'wish-photos');
