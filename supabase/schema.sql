-- ============================================================================
-- Maharshi Mangal Giri Ashram — Supabase schema and Row Level Security
-- ============================================================================
-- Run this file once in the Supabase SQL editor (as the project owner).
-- It is written to be safe to run again:
--   * tables use IF NOT EXISTS
--   * functions use CREATE OR REPLACE
--   * policies are dropped before being recreated
--
-- Security model
--   1. Public visitors (anon) can read only published content and public
--      site settings.
--   2. Signed-in users can write only if their auth.users id exists in
--      public.admin_users. public.is_admin() is SECURITY DEFINER so the
--      membership check does not recurse through admin_users RLS.
--   3. contact_messages can only be written by the server-side contact API
--      using the service role key. The key must never be exposed to the
--      browser.
--
-- After running this file:
--   1. Create an administrator in Authentication > Users.
--   2. Copy that user's UUID and run:
--        insert into public.admin_users (user_id, email)
--        values ('<uuid>', '<email>')
--        on conflict (user_id) do nothing;
--   3. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- Administrator allow-list
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "admin_users read own membership" on public.admin_users;
create policy "admin_users read own membership"
  on public.admin_users
  for select
  to authenticated
  using (user_id = auth.uid());

-- Only project owners / service role add administrators. There are
-- deliberately no insert, update or delete policies for normal clients.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ----------------------------------------------------------------------------
-- Events
-- ----------------------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_hi text not null,
  title_en text not null,
  summary_hi text not null,
  summary_en text not null,
  description_hi text[] not null default '{}'::text[],
  description_en text[] not null default '{}'::text[],
  date_iso date,
  date_note_hi text not null default '',
  date_note_en text not null default '',
  location_hi text not null default '',
  location_en text not null default '',
  status text not null default 'upcoming' check (status in ('upcoming', 'past')),
  image text,
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_published_idx
  on public.events (published, status, date_iso);

alter table public.events enable row level security;

drop policy if exists "events public read published" on public.events;
create policy "events public read published"
  on public.events
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "events admin manage" on public.events;
create policy "events admin manage"
  on public.events
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- News / announcements
-- ----------------------------------------------------------------------------
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_hi text not null,
  title_en text not null,
  excerpt_hi text not null,
  excerpt_en text not null,
  body_hi text[] not null default '{}'::text[],
  body_en text[] not null default '{}'::text[],
  category_hi text not null default '',
  category_en text not null default '',
  published_at date,
  image text,
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_published_idx
  on public.news (published, published_at desc);

alter table public.news enable row level security;

drop policy if exists "news public read published" on public.news;
create policy "news public read published"
  on public.news
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "news admin manage" on public.news;
create policy "news admin manage"
  on public.news
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists news_set_updated_at on public.news;
create trigger news_set_updated_at
  before update on public.news
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Gallery
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  src text not null,
  alt_hi text not null,
  alt_en text not null,
  caption_hi text not null,
  caption_en text not null,
  category text not null default 'ashram'
    check (category in ('mahant', 'darshan', 'festivals', 'katha', 'bhandara', 'ashram', 'videos')),
  width integer,
  height integer,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gallery_items_published_idx
  on public.gallery_items (published, sort_order);

alter table public.gallery_items enable row level security;

drop policy if exists "gallery public read published" on public.gallery_items;
create policy "gallery public read published"
  on public.gallery_items
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "gallery admin manage" on public.gallery_items;
create policy "gallery admin manage"
  on public.gallery_items
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists gallery_items_set_updated_at on public.gallery_items;
create trigger gallery_items_set_updated_at
  before update on public.gallery_items
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Site settings (single row)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  phone text not null default '',
  phone_href text not null default '',
  email text not null default '',
  whatsapp_href text not null default '',
  youtube_url text not null default '',
  facebook_url text not null default '',
  instagram_url text not null default '',
  address_hi text not null default '',
  address_en text not null default '',
  location_line_hi text not null default '',
  location_line_en text not null default '',
  map_query text not null default '',
  map_embed_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Additive migrations for projects created before social links were supported.
alter table public.site_settings
  add column if not exists youtube_url text not null default '',
  add column if not exists facebook_url text not null default '',
  add column if not exists instagram_url text not null default '';

alter table public.site_settings enable row level security;

drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "settings admin manage" on public.site_settings;
create policy "settings admin manage"
  on public.site_settings
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Official contact details supplied by the Ashram. These are the only values
-- seeded here; no bank, UPI, social or schedule information is invented.
insert into public.site_settings (
  id,
  phone,
  phone_href,
  email,
  whatsapp_href,
  address_hi,
  address_en,
  location_line_hi,
  location_line_en,
  map_query,
  map_embed_url
)
values (
  1,
  '+91 9580094376',
  '+919580094376',
  'mmgahirori@gmail.com',
  'https://wa.me/919580094376',
  'अहिरोरी, हरदोई, उत्तर प्रदेश, भारत',
  'Ahirori, Hardoi, Uttar Pradesh, India',
  'अहिरोरी • हरदोई • उत्तर प्रदेश',
  'Ahirori • Hardoi • Uttar Pradesh',
  'Maharshi Mangal Giri Ashram, Ahirori, Hardoi, Uttar Pradesh, India',
  'https://www.google.com/maps?q=Maharshi%20Mangal%20Giri%20Ashram%2C%20Ahirori%2C%20Hardoi%2C%20Uttar%20Pradesh%2C%20India&z=12&output=embed'
)
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- Contact messages
-- ----------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  language text not null default 'hi' check (language in ('hi', 'en')),
  source text not null default 'website',
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

-- The public contact API writes with the service role key, which bypasses RLS.
-- Administrators may review messages from an authenticated session.
drop policy if exists "contact messages admin read" on public.contact_messages;
create policy "contact messages admin read"
  on public.contact_messages
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "contact messages admin update" on public.contact_messages;
create policy "contact messages admin update"
  on public.contact_messages
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists contact_messages_set_updated_at on public.contact_messages;
create trigger contact_messages_set_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Homepage content (singleton per section)
-- ----------------------------------------------------------------------------
create table if not exists public.homepage_content (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title_hi text,
  title_en text,
  subtitle_hi text,
  subtitle_en text,
  body_hi text[] not null default '{}'::text[],
  body_en text[] not null default '{}'::text[],
  cta_label_hi text,
  cta_label_en text,
  cta_href_hi text,
  cta_href_en text,
  image text,
  image_alt_hi text,
  image_alt_en text,
  published boolean not null default false,
  is_live boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.homepage_content enable row level security;

drop policy if exists "homepage public read published" on public.homepage_content;
create policy "homepage public read published"
  on public.homepage_content
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "homepage admin manage" on public.homepage_content;
create policy "homepage admin manage"
  on public.homepage_content
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists homepage_content_set_updated_at on public.homepage_content;
create trigger homepage_content_set_updated_at
  before update on public.homepage_content
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Mahant profiles
-- ----------------------------------------------------------------------------
create table if not exists public.mahant_profiles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_hi text not null,
  title_en text not null,
  subtitle_hi text,
  subtitle_en text,
  body_hi text[] not null default '{}'::text[],
  body_en text[] not null default '{}'::text[],
  image text,
  image_alt_hi text,
  image_alt_en text,
  cta_label_hi text,
  cta_label_en text,
  cta_href_hi text,
  cta_href_en text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mahant_profiles enable row level security;

drop policy if exists "mahant_profiles public read published" on public.mahant_profiles;
create policy "mahant_profiles public read published"
  on public.mahant_profiles
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "mahant_profiles admin manage" on public.mahant_profiles;
create policy "mahant_profiles admin manage"
  on public.mahant_profiles
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists mahant_profiles_set_updated_at on public.mahant_profiles;
create trigger mahant_profiles_set_updated_at
  before update on public.mahant_profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Temples
-- ----------------------------------------------------------------------------
create table if not exists public.temples (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_hi text not null,
  name_en text not null,
  category_hi text,
  category_en text,
  description_hi text[] not null default '{}'::text[],
  description_en text[] not null default '{}'::text[],
  darshan_hi text,
  darshan_en text,
  aarti_hi text,
  aarti_en text,
  image text,
  image_alt_hi text,
  image_alt_en text,
  is_main boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.temples enable row level security;

drop policy if exists "temples public read published" on public.temples;
create policy "temples public read published"
  on public.temples
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "temples admin manage" on public.temples;
create policy "temples admin manage"
  on public.temples
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists temples_set_updated_at on public.temples;
create trigger temples_set_updated_at
  before update on public.temples
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Donations & Seva
-- ----------------------------------------------------------------------------
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_hi text not null,
  title_en text not null,
  category_hi text,
  category_en text,
  description_hi text[] not null default '{}'::text[],
  description_en text[] not null default '{}'::text[],
  cta_label_hi text,
  cta_label_en text,
  cta_href_hi text,
  cta_href_en text,
  image text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.donations enable row level security;

drop policy if exists "donations public read published" on public.donations;
create policy "donations public read published"
  on public.donations
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "donations admin manage" on public.donations;
create policy "donations admin manage"
  on public.donations
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists donations_set_updated_at on public.donations;
create trigger donations_set_updated_at
  before update on public.donations
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Donation inquiries
-- ----------------------------------------------------------------------------
create table if not exists public.donation_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  purpose text not null,
  message text not null,
  language text not null default 'hi' check (language in ('hi', 'en')),
  source text not null default 'website',
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists donation_inquiries_created_idx
  on public.donation_inquiries (created_at desc);

alter table public.donation_inquiries enable row level security;

-- The public donation API writes with the service role key, which bypasses RLS.
-- Administrators may review inquiries from an authenticated session.
drop policy if exists "donation inquiries admin read" on public.donation_inquiries;
create policy "donation inquiries admin read"
  on public.donation_inquiries
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "donation inquiries admin update" on public.donation_inquiries;
create policy "donation inquiries admin update"
  on public.donation_inquiries
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists donation_inquiries_set_updated_at on public.donation_inquiries;
create trigger donation_inquiries_set_updated_at
  before update on public.donation_inquiries
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- About page content
-- ----------------------------------------------------------------------------
create table if not exists public.about_content (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title_hi text,
  title_en text,
  subtitle_hi text,
  subtitle_en text,
  body_hi text[] not null default '{}'::text[],
  body_en text[] not null default '{}'::text[],
  image text,
  image_alt_hi text,
  image_alt_en text,
  image_caption_hi text,
  image_caption_en text,
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.about_content enable row level security;

drop policy if exists "about_content public read published" on public.about_content;
create policy "about_content public read published"
  on public.about_content
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "about_content admin manage" on public.about_content;
create policy "about_content admin manage"
  on public.about_content
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists about_content_set_updated_at on public.about_content;
create trigger about_content_set_updated_at
  before update on public.about_content
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Explicit grants. RLS still decides which rows are visible.
-- ----------------------------------------------------------------------------
grant select on public.events, public.news, public.gallery_items, public.site_settings, public.homepage_content, public.mahant_profiles, public.temples, public.donations, public.about_content
  to anon, authenticated;
grant insert, update, delete on public.events, public.news, public.gallery_items, public.site_settings, public.homepage_content, public.mahant_profiles, public.temples, public.donations, public.about_content
  to authenticated;

grant select on public.admin_users to authenticated;

revoke all on public.contact_messages from anon;
revoke all on public.contact_messages from authenticated;
grant select, update on public.contact_messages to authenticated;

revoke all on public.donation_inquiries from anon;
revoke all on public.donation_inquiries from authenticated;
grant select, update on public.donation_inquiries to authenticated;

-- ----------------------------------------------------------------------------
-- Image uploads (Supabase Storage)
-- ----------------------------------------------------------------------------
-- The admin panel lets administrators upload photos instead of typing image
-- URLs. Uploads go to a Supabase Storage bucket via /api/admin/upload-image,
-- which is protected by admin authentication and uses SUPABASE_SERVICE_ROLE_KEY
-- (server only).
--
-- Setup (once, in Supabase Dashboard -> Storage):
--   1. Create a public bucket named: ashram-images
--   2. Make the bucket public so uploaded images have a public URL.
--   3. Add a storage policy allowing authenticated users to insert objects:
--        create policy "authenticated users can upload"
--          on storage.objects for insert
--          to authenticated
--          with check (bucket_id = 'ashram-images');
--   4. Add SUPABASE_SERVICE_ROLE_KEY to .env.local (server environment only,
--      never expose it to the browser).
--
-- Uploaded files are stored under: ashram-images/uploads/<filename>

-- ----------------------------------------------------------------------------
-- Homepage content: live katha section support (additive migration)
-- ----------------------------------------------------------------------------
alter table public.homepage_content
  add column if not exists is_live boolean not null default false,
  add column if not exists image_alt_hi text,
  add column if not exists image_alt_en text;
