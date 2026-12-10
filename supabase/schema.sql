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

-- ============================================================================
-- SECURITY HARDENING: roles, record ownership and login throttling
-- ============================================================================
-- Run this section (or the whole file) after upgrading. It is idempotent.
--
-- Roles
--   owner / admin : full content and settings management.
--   editor        : may create records and edit or delete only records they
--                   created. Editors cannot change site settings or enquiry
--                   records.
--
-- Existing administrators are given the 'admin' role by default so the
-- upgrade never locks anybody out. To demote an account to editor:
--   update public.admin_users set role = 'editor' where email = '<email>';
-- ============================================================================

alter table public.admin_users
  add column if not exists role text not null default 'admin';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'admin_users_role_check'
      and conrelid = 'public.admin_users'::regclass
  ) then
    alter table public.admin_users
      add constraint admin_users_role_check
      check (role in ('owner', 'admin', 'editor'));
  end if;
end $$;

create or replace function public.can_manage_all()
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
      and role in ('owner', 'admin')
  );
$$;

create or replace function public.can_manage_settings()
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
      and role in ('owner', 'admin')
  );
$$;

revoke all on function public.can_manage_all() from public;
revoke all on function public.can_manage_settings() from public;
grant execute on function public.can_manage_all() to authenticated;
grant execute on function public.can_manage_settings() to authenticated;

-- ----------------------------------------------------------------------------
-- Record ownership
-- ----------------------------------------------------------------------------
create or replace function public.set_created_by()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    -- Authenticated clients can only create records for themselves. The
    -- service role (auth.uid() is null) keeps any explicit value.
    if auth.uid() is not null then
      new.created_by := auth.uid();
    end if;
  elsif tg_op = 'UPDATE' then
    -- Ownership can never be reassigned through the public API.
    new.created_by := old.created_by;
  end if;
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'events',
    'news',
    'gallery_items',
    'homepage_content',
    'mahant_profiles',
    'temples',
    'donations',
    'about_content',
    'live_streams'
  ]
  loop
    if to_regclass(format('public.%I', table_name)) is not null then
      execute format(
        'alter table public.%I add column if not exists created_by uuid references auth.users (id) on delete set null',
        table_name
      );
      execute format(
        'drop trigger if exists %I on public.%I',
        table_name || '_set_created_by',
        table_name
      );
      execute format(
        'create trigger %I before insert or update on public.%I for each row execute function public.set_created_by()',
        table_name || '_set_created_by',
        table_name
      );
    end if;
  end loop;
end $$;

-- Replace the old "any administrator can do anything" policies with explicit
-- ownership-aware policies for every editable content table.
drop policy if exists "events admin manage" on public.events;
drop policy if exists "news admin manage" on public.news;
drop policy if exists "gallery admin manage" on public.gallery_items;
drop policy if exists "homepage admin manage" on public.homepage_content;
drop policy if exists "mahant_profiles admin manage" on public.mahant_profiles;
drop policy if exists "temples admin manage" on public.temples;
drop policy if exists "donations admin manage" on public.donations;
drop policy if exists "about_content admin manage" on public.about_content;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'events',
    'news',
    'gallery_items',
    'homepage_content',
    'mahant_profiles',
    'temples',
    'donations',
    'about_content'
  ]
  loop
    execute format(
      'drop policy if exists %I on public.%I',
      table_name || ' admin read',
      table_name
    );
    execute format(
      'drop policy if exists %I on public.%I',
      table_name || ' admin insert',
      table_name
    );
    execute format(
      'drop policy if exists %I on public.%I',
      table_name || ' admin update',
      table_name
    );
    execute format(
      'drop policy if exists %I on public.%I',
      table_name || ' admin delete',
      table_name
    );

    execute format(
      'create policy %I on public.%I for select to authenticated using (public.is_admin())',
      table_name || ' admin read',
      table_name
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (public.is_admin())',
      table_name || ' admin insert',
      table_name
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (public.is_admin() and (public.can_manage_all() or created_by = auth.uid())) with check (public.is_admin() and (public.can_manage_all() or created_by = auth.uid()))',
      table_name || ' admin update',
      table_name
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (public.is_admin() and (public.can_manage_all() or created_by = auth.uid()))',
      table_name || ' admin delete',
      table_name
    );
  end loop;
end $$;

-- Site settings are administrator-level only.
drop policy if exists "settings admin manage" on public.site_settings;
drop policy if exists "settings admin manage rbac" on public.site_settings;
create policy "settings admin manage rbac"
  on public.site_settings
  for all
  to authenticated
  using (public.can_manage_settings())
  with check (public.can_manage_settings());

-- Enquiry review is administrator-level only. Editors do not need visitor
-- contact details to manage their own content.
drop policy if exists "contact messages admin read" on public.contact_messages;
create policy "contact messages admin read"
  on public.contact_messages
  for select
  to authenticated
  using (public.can_manage_all());

drop policy if exists "contact messages admin update" on public.contact_messages;
create policy "contact messages admin update"
  on public.contact_messages
  for update
  to authenticated
  using (public.can_manage_all())
  with check (public.can_manage_all());

drop policy if exists "donation inquiries admin read" on public.donation_inquiries;
create policy "donation inquiries admin read"
  on public.donation_inquiries
  for select
  to authenticated
  using (public.can_manage_all());

drop policy if exists "donation inquiries admin update" on public.donation_inquiries;
create policy "donation inquiries admin update"
  on public.donation_inquiries
  for update
  to authenticated
  using (public.can_manage_all())
  with check (public.can_manage_all());

-- ----------------------------------------------------------------------------
-- Live Katha sessions
-- ----------------------------------------------------------------------------
create table if not exists public.live_streams (
  id uuid primary key default gen_random_uuid(),
  title_hi text not null,
  title_en text not null,
  speaker_hi text not null default '',
  speaker_en text not null default '',
  description_hi text[] not null default '{}'::text[],
  description_en text[] not null default '{}'::text[],
  platform text not null default 'youtube'
    check (platform in ('youtube', 'facebook', 'external')),
  stream_url text not null default ''
    check (stream_url = '' or stream_url ~* '^https://'),
  stream_id text not null default '',
  thumbnail_url text
    check (thumbnail_url is null or thumbnail_url = '' or thumbnail_url ~* '^(https://|/)'),
  status text not null default 'scheduled'
    check (status in ('scheduled', 'live', 'ended')),
  scheduled_at timestamptz,
  recording_url text not null default ''
    check (recording_url = '' or recording_url ~* '^https://'),
  published boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists live_streams_public_idx
  on public.live_streams (published, status, scheduled_at desc);

alter table public.live_streams enable row level security;

drop policy if exists "live_streams public read published" on public.live_streams;
create policy "live_streams public read published"
  on public.live_streams
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "live_streams admin read" on public.live_streams;
create policy "live_streams admin read"
  on public.live_streams
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "live_streams admin insert" on public.live_streams;
create policy "live_streams admin insert"
  on public.live_streams
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "live_streams admin update" on public.live_streams;
create policy "live_streams admin update"
  on public.live_streams
  for update
  to authenticated
  using (public.is_admin() and (public.can_manage_all() or created_by = auth.uid()))
  with check (public.is_admin() and (public.can_manage_all() or created_by = auth.uid()));

drop policy if exists "live_streams admin delete" on public.live_streams;
create policy "live_streams admin delete"
  on public.live_streams
  for delete
  to authenticated
  using (public.is_admin() and (public.can_manage_all() or created_by = auth.uid()));

drop trigger if exists live_streams_set_updated_at on public.live_streams;
create trigger live_streams_set_updated_at
  before update on public.live_streams
  for each row execute function public.set_updated_at();

drop trigger if exists live_streams_set_created_by on public.live_streams;
create trigger live_streams_set_created_by
  before insert or update on public.live_streams
  for each row execute function public.set_created_by();

grant select on public.live_streams to anon, authenticated;
grant insert, update, delete on public.live_streams to authenticated;

-- Extra server-side guards for rows written directly through the API. They
-- are added as NOT VALID so a partially migrated project keeps working; new
-- and updated rows are still checked.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'live_streams_youtube_host_check'
      and conrelid = 'public.live_streams'::regclass
  ) then
    alter table public.live_streams
      add constraint live_streams_youtube_host_check
      check (
        platform <> 'youtube'
        or stream_url = ''
        or stream_url ~* '^https://([a-z0-9-]+\.)*(youtube\.com|youtu\.be|youtube-nocookie\.com)/'
      ) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'live_streams_published_schedule_check'
      and conrelid = 'public.live_streams'::regclass
  ) then
    alter table public.live_streams
      add constraint live_streams_published_schedule_check
      check (published = false or status <> 'scheduled' or scheduled_at is not null)
      not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'live_streams_public_url_check'
      and conrelid = 'public.live_streams'::regclass
  ) then
    alter table public.live_streams
      add constraint live_streams_public_url_check
      check (
        (stream_url = '' or stream_url !~* '[?&](key|secret|token|signature|password|passphrase|auth|stream_key|streamkey)=')
        and
        (recording_url = '' or recording_url !~* '[?&](key|secret|token|signature|password|passphrase|auth|stream_key|streamkey)=')
      ) not valid;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Social feed configuration
-- ----------------------------------------------------------------------------
alter table public.site_settings
  add column if not exists youtube_channel_id text not null default '',
  add column if not exists social_section_enabled boolean not null default true;

-- Refuse javascript:, data: or other non-HTTPS external links in the public
-- settings row. Existing invalid values are cleared first so the constraint
-- can be validated safely.
update public.site_settings
  set youtube_url = case when youtube_url ~* '^https://' then youtube_url else '' end,
      facebook_url = case when facebook_url ~* '^https://' then facebook_url else '' end,
      instagram_url = case when instagram_url ~* '^https://' then instagram_url else '' end
  where youtube_url !~* '^https://'
     or facebook_url !~* '^https://'
     or instagram_url !~* '^https://';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'site_settings_social_https_check'
      and conrelid = 'public.site_settings'::regclass
  ) then
    alter table public.site_settings
      add constraint site_settings_social_https_check
      check (
        (youtube_url = '' or youtube_url ~* '^https://') and
        (facebook_url = '' or facebook_url ~* '^https://') and
        (instagram_url = '' or instagram_url ~* '^https://') and
        (whatsapp_href = '' or whatsapp_href ~* '^https://')
      ) not valid;
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'site_settings_youtube_channel_check'
      and conrelid = 'public.site_settings'::regclass
  ) then
    alter table public.site_settings
      add constraint site_settings_youtube_channel_check
      check (youtube_channel_id = '' or youtube_channel_id ~ '^UC[A-Za-z0-9_-]{22}$')
      not valid;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- Persistent login throttling (server-only)
-- ----------------------------------------------------------------------------
create table if not exists public.login_attempts (
  key text primary key,
  attempts integer not null default 0,
  reset_at timestamptz not null,
  updated_at timestamptz not null default now()
);

create index if not exists login_attempts_reset_idx
  on public.login_attempts (reset_at);

alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;

create or replace function public.register_login_failure(
  p_key text,
  p_window_seconds integer default 900
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_key is null or length(p_key) = 0 or length(p_key) > 200 then
    return;
  end if;

  if p_window_seconds is null or p_window_seconds < 60 or p_window_seconds > 86400 then
    p_window_seconds := 900;
  end if;

  insert into public.login_attempts (key, attempts, reset_at, updated_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds), now())
  on conflict (key) do update
    set attempts = case
          when public.login_attempts.reset_at <= now() then 1
          else public.login_attempts.attempts + 1
        end,
        reset_at = case
          when public.login_attempts.reset_at <= now() then excluded.reset_at
          else public.login_attempts.reset_at
        end,
        updated_at = now();
end;
$$;

revoke all on function public.register_login_failure(text, integer) from public;
grant execute on function public.register_login_failure(text, integer) to service_role;
