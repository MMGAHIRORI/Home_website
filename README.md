# महर्षि मंगल गिरि आश्रम — Official Website

Official bilingual website for **Maharshi Mangal Giri Ashram / महर्षि मंगल गिरि आश्रम**, Ahirori, Hardoi, Uttar Pradesh.

- Hindi is the default language (`/hi`). English is available at `/en`.
- Public pages: Home, About, Spiritual Tradition (Bramhaleen Shiv Giri Ji), Current Spiritual Head (Mahant Divyagiri Ji), nine service pages, Events, Gallery, News, Contact, Donation & Seva, Privacy, and a custom 404.
- Includes a secure, Supabase-ready administration area at `/hi/admin` and `/en/admin`.

## Official information used on this site

| Field | Value |
| --- | --- |
| Name | महर्षि मंगल गिरि आश्रम / Maharshi Mangal Giri Ashram |
| Location | अहिरोरी, हरदोई, उत्तर प्रदेश / Ahirori, Hardoi, Uttar Pradesh |
| Current spiritual head | महंत दिव्यगिरि जी महाराज / Mahant Divyagiri Ji Maharaj |
| Predecessor | ब्रह्मलीन श्री शिवगिरि जी महाराज / Bramhaleen Shiv Giri Ji Maharaj |
| Phone | +91 9580094376 |
| Email | mmgahirori@gmail.com |

No historical dates, establishment year, registration number, bank/UPI details, event dates, schedule, quotations, awards or social-media URLs have been invented. Anything not supplied by the Ashram is either omitted or shown as “contact the Ashram” / “to be announced”.

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19 + TypeScript
- Tailwind CSS 3.4
- Lucide icons
- Supabase Auth + Postgres + Row Level Security
- Resend for contact-form email
- Zod validation
- Sharp for local image preparation

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The proxy redirects `/` to `/hi`.

Useful scripts:

```bash
npm run typecheck     # TypeScript
npm run build         # production build
npm run start         # serve the production build
npm run prepare:assets
npm run generate:og
```

`prepare:assets` regenerates the optimised WebP images and icons from the original photographs in the project root. `generate:og` rebuilds `public/brand/og-cover.jpg`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in only what you have.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, e.g. `https://example.org`. Used by metadata, sitemap, robots and JSON-LD. |
| `NEXT_PUBLIC_GA_ID` | Optional Google Analytics 4 measurement ID. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional Search Console verification token. |
| `RESEND_API_KEY` | Server-only Resend key for the contact form. |
| `CONTACT_TO_EMAIL` | Inbox that receives enquiries. |
| `CONTACT_FROM_EMAIL` | Verified Resend sender, e.g. `Ashram <contact@example.org>`. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used by the contact/donation APIs, admin image uploads and persistent login throttling. Never expose this. |
| `YOUTUBE_API_KEY` | Optional server-only YouTube Data API v3 key. Enables the latest-video feed when a channel ID is set in Site settings. |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. Safe to expose. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key. Safe to expose; RLS protects data. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Legacy alias for the anon key. Use only if the project still issues anon keys. |

`NEXT_PUBLIC_*` values are embedded at build time. Rebuild after changing them.

## Contact form

The form posts to `app/api/contact/route.ts`.

- Zod validates the payload. A hidden honeypot field and an in-memory per-IP rate limit reduce abuse.
- If Resend is configured, the enquiry is emailed to `CONTACT_TO_EMAIL`.
- If Supabase is configured, the enquiry is also stored in `public.contact_messages`.
- If neither backend is configured, the API returns **503** and the UI clearly says the form is unavailable. It never pretends a message was sent.
- The Resend sender domain must be verified before production use.

## Administration

### Local preview (development only)

If Supabase variables are absent and `NODE_ENV !== "production"`, `/hi/admin` opens a local preview. Changes are saved to `localStorage` in that browser only. Nothing is published or sent to Supabase. Use **Export drafts** to download the JSON, or **Reset** to discard it.

This preview is deliberately disabled in production. A production build without Supabase shows setup instructions instead.

### Supabase setup

1. Create a project at <https://supabase.com>.
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). It is idempotent.
3. Go to **Authentication → Users** and create an email/password administrator.
4. Copy that user’s UUID and add it to the allow-list. In the SQL editor, run:

   ```sql
   insert into public.admin_users (user_id, email, role)
   values ('<user-uuid>', '<email>', 'owner')
   on conflict (user_id) do update set role = excluded.role, email = excluded.email;
   ```

   Use `owner` or `admin` for full management and `editor` for accounts that may create content and edit only their own records. Existing administrators keep the `admin` role after the migration, so nobody is locked out. If the account was created with email confirmation enabled, confirm it (or create it with **Auto Confirm User**).

5. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (and in the hosting provider’s environment). Set `SUPABASE_SERVICE_ROLE_KEY` server-side for uploads, enquiry storage and persistent login throttling.
6. Create a **public** Storage bucket named `ashram-images` (or confirm the one referenced by `supabase/schema.sql`). Admin uploads use this bucket.
7. Rebuild and open `/hi/admin` or `/en/admin`. The app redirects to the secure sign-in page; use the administrator account created in step 3.

### Security model

- `/hi/admin` and `/en/admin` are protected by a server-side session check using `supabase.auth.getUser()`; unauthenticated visitors are redirected to the bilingual sign-in page. The dashboard’s client-side login form has been removed so the throttled Server Action cannot be bypassed.
- Sign-in uses a Server Action with Zod validation, generic error messages, security logging and two rate-limit buckets: **5 failed attempts per account** and **25 per IP** in a rolling 15-minute window. Raw emails and IPs are hashed with SHA-256 before they are stored. Counters live in `public.login_attempts` when `SUPABASE_SERVICE_ROLE_KEY` is set and fall back to a bounded in-memory map otherwise.
- Roles live in `public.admin_users.role`:
  - `owner` and `admin` manage all content, settings and enquiry statuses.
  - `editor` may create records and edit or delete only records they created. Editors cannot change site settings or enquiry statuses.
- A valid Supabase session is not enough: authenticated writes also require membership in `public.admin_users`, checked by the `SECURITY DEFINER` function `public.is_admin()`. Ownership is enforced by RLS, and triggers force `created_by` to the current user on insert and preserve it on update, so it cannot be reassigned through the API.
- Anonymous visitors can read only published content rows plus the public `site_settings` row.
- `admin_users` cannot be modified by normal clients; administrators are provisioned in the SQL editor / with the service role.
- `login_attempts` is server-only and exposed through the `register_login_failure()` RPC granted solely to `service_role`.
- `contact_messages` and `donation_inquiries` cannot be read or written by anonymous clients. The APIs write with the service-role key on the server; administrators can review messages when signed in.
- The service-role key is used only inside server route handlers and is never sent to the browser.

### Image uploads and duplicates

Admin image fields accept JPEG, PNG, WebP or AVIF files up to 5 MB. The upload route verifies the real file signature (not just the browser-supplied MIME type), hashes the bytes with SHA-256 and stores the object at `uploads/<sha256>.<ext>`. Identical bytes map to the same path, so a repeated upload reuses the existing file and returns `duplicate: true`. The form also calls `/api/admin/upload-image/check` before uploading, then shows a clear message that the existing image was reused instead of silently storing another copy.

### Live Katha and social media

- **Live Katha** in the admin panel manages `public.live_streams`: platform (YouTube / Facebook / external), public stream URL or video ID, title, speaker, description, thumbnail, status (`scheduled`, `live`, `ended`), schedule, recording URL and publish flag. Only public HTTPS links are accepted; private stream keys are rejected. The editor shows a live player preview and the live/publish state while you type, so a stream can be tested before it is published. YouTube thumbnails are used automatically when no custom thumbnail is set. The homepage shows a live player only when a row is both `status = 'live'` and `published = true`. Scheduled and past sessions have dedicated cards, and the section has a clear offline/fallback state.
- **Site settings → Social** controls the official YouTube, Facebook, Instagram and WhatsApp links plus the optional social section. Invalid non-HTTPS links are rejected. No posts, follower counts or social activity are invented; the optional latest-video reel uses the YouTube Data API only when `YOUTUBE_API_KEY` and `youtube_channel_id` are configured.
- **Share buttons** on news and event detail pages use official share intents and a copy-link action. They do not track visitors.

### Admin content vs. public content

The public home and About pages read from Supabase when the project is configured, falling back to the reviewed TypeScript modules in `src/content/` whenever a table is empty. Other pages currently render the reviewed static content and can be wired to the same fetch layer incrementally.

Saving a record in the admin panel updates Supabase only. If the homepage or About page is published, refresh the public page to see the change. The site is statically revalidated, so a deployment may cache a page briefly.

## Content and imagery integrity

- `LOGO .png` / `ICO.png` were **not** used because the supplied artwork says “अहिरोई, छत्तीसगढ़”, which conflicts with the official Ahirori, Hardoi (Uttar Pradesh) location. The site uses the custom vector mark in `public/brand/`.
- `banner0.png` was **not** used because it is an AI-generated event poster. `BANNER.jpeg` is used as an archival festival invitation with its original lettering visible.
- The portrait of Bramhaleen Shiv Giri Ji is cropped inside its decorative border from the supplied `GURUG.jpeg`; the photograph itself is not altered.
- No official portrait of Mahant Divyagiri Ji was supplied. The current-head page therefore uses a clearly marked “official photograph awaited” placeholder rather than a substituted or generated face.
- No event dates, bank/UPI details, map coordinates, social URLs or video IDs were invented. Social links and live streams remain empty until an administrator adds official public URLs.

## Project structure

```text
src/
  app/
    [lang]/
      (site)/              public website
      (admin)/admin/       administration
    api/contact/           contact form API
    robots.ts, sitemap.ts, manifest.ts
  components/              shared UI, live player, social section and admin UI
  content/                 reviewed bilingual content
  lib/
    admin/                 adapters, auth, config, uploads, throttling, seed
    live-stream.ts         stream URL validation, YouTube IDs, embed helpers
    content-fetch.ts       public content, live sessions and YouTube feed
    seo.ts, site.ts, ui.ts, types.ts, utils.ts
supabase/schema.sql        tables, triggers, RLS and login throttling
public/
  brand/                   logo, icons, OG image
  images/                  authentic optimised photography
```

## Deployment notes

- Run the latest [`supabase/schema.sql`](supabase/schema.sql) against the production project before deploying. It is idempotent and adds roles, ownership RLS, `live_streams`, social settings and `login_attempts`.
- Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS origin before building.
- Set `SUPABASE_SERVICE_ROLE_KEY` server-side. Without it, uploads, persistent enquiry storage and cross-instance login throttling are unavailable; the in-memory throttle still protects a single instance.
- Use a Node.js host that supports Next.js server routes (the contact API needs a server).
- Configure the Resend domain and environment variables.
- Create the public `ashram-images` Storage bucket before uploading images.
- Optionally set `YOUTUBE_API_KEY` and the channel ID under **Site settings → Social** to show the latest videos.
- Run `npm run build` and verify `/hi`, `/en`, `/hi/admin`, `/sitemap.xml` and `/robots.txt`.
- Supabase RLS is the security boundary; never disable it and never expose the service-role key.

## Verification

```bash
npm run typecheck
npm run build
```

Then smoke-test both languages, all navigation links, the gallery lightbox and filters, the contact form’s unavailable state (without keys), the sitemap, robots, and the admin setup screen. With Supabase configured, also test:

- sign-in throttling after repeated wrong passwords (account and IP limits),
- editor vs. administrator access (editors must not see Site settings and cannot edit another user’s record),
- uploading the same image twice (the existing file should be reused),
- a scheduled, live and ended session, including the offline fallback,
- rejecting a private or non-HTTPS stream URL,
- social links and share buttons.
