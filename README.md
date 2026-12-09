# Christmas Wish Tree

An interactive 360° real-time 3D Christmas Wish Tree built with **React (Vite)**, **TypeScript**, **Tailwind CSS**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), **Framer Motion**, and **Supabase**.

## Features

- **Classic Christmas Winter Aesthetic:** Crisp Snow White (`#FAFAFA`), festive Crimson Red (`#B91C1C`), warm twinkling golden fairy lights (`#FDE047`), and deep evergreen pine foliage (`#064E3B`) with subtle falling snow particles.
- **Hyper-Realistic 360° 3D Christmas Tree:** Multi-tiered feathered pine boughs (`InstancedMesh`), snow-frosted needle tips, crimson velvet tree skirt, glowing beveled golden star topper, organic spiral twinkling fairy lights, PBR reflections, and subtle bloom post-processing.
- **1,000 Algorithmic Branch Slots:** Non-overlapping area-uniform conical golden-spiral branch coordinates rendered via per-type `InstancedMesh` groups for smooth 60 FPS performance even at full 1,000-ornament capacity.
- **Two-Step Tactile Wish & Ornament Creation:**
  - **Step 1 — Vintage Parchment Scroll (`Parşömen`):** Aged parchment scroll with curled rollers, live 4-font switcher (*Calligraphy, Classic Serif, Cursive Script, Clean Modern*), and a wax-sealed pinned vintage photo attachment uploaded privately to the `wish-photos` Supabase Storage bucket.
  - **Step 2 — 3D Ornament Customizer:** Live interactive 360° 3D studio preview supporting 7 ornament shapes (`bauble`, `snow_globe`, `candy_cane`, `stocking`, `bell`, `star`, `gingerbread`) and 6 festive finishes (*Crimson Red, Snow White, Metallic Gold, Emerald Green, Ice Blue, Rose Gold*).
- **Strict Privacy & Real-Time Sync:**
  - Reads existing ornaments exclusively from the `public_ornaments` Supabase view (`id`, `ornament_type`, `ornament_color`, `slot_index`, `created_at`). `wish_text` and `photo_url` are never fetched or exposed.
  - Subscribes to `INSERT` events on `wishes` via Supabase Realtime (`postgres_changes`), strips all private fields immediately, and animates new ornaments onto every connected user's tree with a swinging spring drop and golden sparkle burst.

## Digital Time Capsule & Edge Function Deployment

1. **Apply Updated Schema & RLS:** Run [`supabase/schema.sql`](supabase/schema.sql) to add `owner_email`, `unlock_at`, `is_notified`, owner-scoped `SELECT` RLS on `public.wishes`, and owner-scoped `SELECT` RLS on `wish-photos`.
2. **Deploy the Daily Delivery Edge Function:**
   ```bash
   supabase functions deploy deliver-time-capsules --no-verify-jwt
   supabase secrets set RESEND_API_KEY=re_xxx RESEND_FROM_EMAIL="Christmas Wish Tree <wishes@yourdomain.com>" PUBLIC_APP_URL="https://yourdomain.com" CRON_SECRET="your-random-secret"
   ```
3. **Schedule Daily Delivery:** Enable `pg_cron` and `pg_net` in Supabase and run the commented `cron.schedule(...)` snippet at the bottom of [`supabase/schema.sql`](supabase/schema.sql).

## Setup

1. **Environment Variables** — ensure `.env` contains your Supabase project base URL and anon key:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
   *(If your `.env` includes `/rest/v1/`, the client normalizes it automatically.)*

2. **Database & Storage** — apply [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor if you haven't already set up `wishes`, `public_ornaments`, Realtime publication, and the private `wish-photos` bucket.

3. **Run Locally:**
   ```bash
   npm install
   npm run dev
   ```

4. **Production Build:**
   ```bash
   npm run build
   ```
