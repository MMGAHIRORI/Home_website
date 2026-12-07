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
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used by the contact and donation APIs to store enquiries. Never expose this. |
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
4. Copy that user’s UUID and add it to the allow-list. You can edit the placeholders in [`supabase/admin-setup.sql`](supabase/admin-setup.sql) and run it, or run:

   ```sql
   insert into public.admin_users (user_id, email)
   values ('<user-uuid>', '<email>')
   on conflict (user_id) do nothing;
   ```

   If the account was created with email confirmation enabled, confirm it (or create it with **Auto Confirm User**).

5. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (and in the hosting provider’s environment).
6. Rebuild and open `/hi/admin` or `/en/admin`. The app redirects to the secure sign-in page; use the administrator account created in step 3.

### Security model

- `/hi/admin` and `/en/admin` are protected by a server-side session check using `supabase.auth.getUser()`; unauthenticated visitors are redirected to the bilingual sign-in page.
- Sign-in is handled by a Server Action with Zod validation, generic error messages and a per-IP rate limit. No credentials or service keys are sent to the browser.
- A valid Supabase session is not enough: authenticated writes also require membership in `public.admin_users`, checked by the `SECURITY DEFINER` function `public.is_admin()`.
- Anonymous visitors can read only published content rows plus the public `site_settings` row.
- `admin_users` cannot be modified by normal clients; administrators are provisioned in the SQL editor / with the service role.
- `contact_messages` and `donation_inquiries` cannot be read or written by anonymous clients. The APIs write with the service-role key on the server; administrators can review messages when signed in.
- The service-role key is used only inside server route handlers and is never sent to the browser.

### Admin content vs. public content

The public home and About pages read from Supabase when the project is configured, falling back to the reviewed TypeScript modules in `src/content/` whenever a table is empty. Other pages currently render the reviewed static content and can be wired to the same fetch layer incrementally.

Saving a record in the admin panel updates Supabase only. If the homepage or About page is published, refresh the public page to see the change. The site is statically revalidated, so a deployment may cache a page briefly.

## Content and imagery integrity

- `LOGO .png` / `ICO.png` were **not** used because the supplied artwork says “अहिरोई, छत्तीसगढ़”, which conflicts with the official Ahirori, Hardoi (Uttar Pradesh) location. The site uses the custom vector mark in `public/brand/`.
- `banner0.png` was **not** used because it is an AI-generated event poster. `BANNER.jpeg` is used as an archival festival invitation with its original lettering visible.
- The portrait of Bramhaleen Shiv Giri Ji is cropped inside its decorative border from the supplied `GURUG.jpeg`; the photograph itself is not altered.
- No official portrait of Mahant Divyagiri Ji was supplied. The current-head page therefore uses a clearly marked “official photograph awaited” placeholder rather than a substituted or generated face.
- No event dates, bank/UPI details, map coordinates, social URLs or video IDs were invented.

## Project structure

```text
src/
  app/
    [lang]/
      (site)/              public website
      (admin)/admin/       administration
    api/contact/           contact form API
    robots.ts, sitemap.ts, manifest.ts
  components/              shared UI and admin UI
  content/                 reviewed bilingual content
  lib/
    admin/                 adapters, config, seed
    seo.ts, site.ts, ui.ts, types.ts, utils.ts
supabase/schema.sql        tables, triggers, RLS
public/
  brand/                   logo, icons, OG image
  images/                  authentic optimised photography
```

## Deployment notes

- Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS origin before building.
- Use a Node.js host that supports Next.js server routes (the contact API needs a server).
- Configure the Resend domain and environment variables.
- Run `npm run build` and verify `/hi`, `/en`, `/hi/admin`, `/sitemap.xml` and `/robots.txt`.
- Supabase RLS is the security boundary; never disable it and never expose the service-role key.

## Verification

```bash
npm run typecheck
npm run build
```

Then smoke-test both languages, all navigation links, the gallery lightbox and filters, the contact form’s unavailable state (without keys), the sitemap, robots, and the admin setup screen.
