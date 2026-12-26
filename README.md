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
2. Open **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql). Then apply [the visitor and donation migration](supabase/visitor-and-donation-upgrade.sql). Both scripts are idempotent.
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

## Visitor and donation update

Apply [visitor-and-donation-upgrade.sql](supabase/visitor-and-donation-upgrade.sql) after the base schema before deploying this version. The website needs the server-only SUPABASE_SERVICE_ROLE_KEY and the normal public Supabase URL and publishable key. Configure Resend to enable email notifications.

- Run npm ci, node scripts/check-visitor-upgrade.cjs, npm run typecheck and npm run build.
- In Settings, enter confirmed darshan and aarti hours in local time, verified entrance coordinates and official social profiles. Blank times use phone links. A blank pin keeps map search.
- In Events, use Confirmed date for the programme day. Undated programmes are tentative. After that day in India the programme moves to past events when the page refreshes.
- In Donation Inquiries, compare the donor, UTR and amount with the bank statement. An owner or administrator can select Verified to permanently issue a receipt and attempt email delivery. Donors can check the status with email and UTR. Earlier inquiries without a UTR cannot issue a receipt.
- Before release, test pending, rejected, verified and duplicate transfers in staging. Check both languages and confirm the UPI destination and amount in the payment app without submitting a transfer.

## Phase 3 — Daily Darshan, Panchang and Aarti Schedule

Run [daily-darshan.sql](supabase/daily-darshan.sql) in Supabase after the two earlier SQL files. The new visitor pages are /hi/daily-darshan and /en/daily-darshan. Both use Asia/Kolkata for dates. The homepage has a 60-second revalidation interval.

1. In Admin → Daily Darshan choose the date the photograph was taken and the morning or evening session. Upload an authentic photograph, add captions, and publish. Each date has two slots. Edit an existing slot to replace the photo. Future records stay out of the public feed until that date. Storage is public, so only upload photos cleared for public viewing.
2. In Admin → Aarti Schedule select the weekday, leave the date empty, and enter the confirmed times. For a festival select One date only, set the date, and enter the entire revised schedule. A dated cancellation needs both time fields empty. Publish the record. The priority is a dated entry, weekly entry, Settings hours, then a call link. Scheduled times do not change the darshan hours.
3. Under Events publish confirmed celebrations and observances. The Panchang describes astronomical conditions at local sunrise. It does not assign religious fasting dates. Calendar calculations use Astronomy Engine, the approximate mean Lahiri offset, and the Settings map pin or Ahirori village centre (27.34083, 80.27889). This fallback is never used as a visitor directions pin.
4. Set NEXT_PUBLIC_SITE_URL to the public HTTPS origin for WhatsApp links. Use a storage origin that allows image downloads by the site. If a download is blocked, visitors can open the original.
5. After npm ci, run node scripts/check-visitor-upgrade.cjs --ephemeris, npm run typecheck and npm run build. Verify in staging that tomorrow's image is hidden and a date override is reflected in both languages. Compare calendar results before enabling public use.

Reference checks: [Astronomy Engine](https://github.com/cosinekitty/astronomy/tree/master/source/js), [Ahirori village coordinates](https://en.wikipedia.org/wiki/Ahrori), [Lahiri epoch](https://docs.rs/astro-engine-core/latest/astro_engine_core/ayanamsha/constant.LAHIRI_MEAN_J2000_DEG.html), [Hardoi, 26 December 2026](https://www.kalpanchang.in/panchang/hardoi/2026-12-26).

## Phase 4 — Broadcasts and event registration

Run [event-registrations.sql](supabase/event-registrations.sql) after the base schema and Phase 1 and 3 migrations. The public request route needs the server-only service role key. Existing events remain closed until explicitly opened.

- In Events, publish a confirmed date, select Upcoming and enable Accept registration requests. Close the form when registration ends. On the day itself, registration stays open until closed. The calendar uses the Indian date and shows only dated entries.
- The form records a request for 1–10 people per mobile number per event date. Repeated submissions do not change the original group size or status. This is a request system without seat allocation. Owners and administrators review requests under Event Registrations and call the visitor. No SMS or email is sent automatically. For a reschedule contact existing registrants and cancel their old requests. Keep event records with registrations and mark them past instead of deleting them.
- Live Streams times are entered in IST. Publish the public video URL for each broadcast. Optional server-only YOUTUBE_API_KEY enables YouTube Data API v3 status checks for those videos. The site uses the saved status without an API key, on API failure, and for other platforms. The countdown never starts playback or marks a broadcast live. Scheduled sessions without an actual start disappear six hours after the scheduled time. A visible homepage requests a refresh each minute. Caching can delay changes.
- Mark an entry Ended and supply a public replay URL to preserve it in the searchable archive. The existing broadcast URL is used if no separate replay is supplied. Do not publish private streaming keys. Check the replay after the broadcast.
- Run node scripts/check-visitor-upgrade.cjs --ephemeris after npm ci. In staging verify registration permissions with an administrator and a visitor, then test a real stream and its recording.

## Phase 5 — Puja and seva requests

Apply [seva-requests.sql](supabase/seva-requests.sql) in Supabase after the base schema. Requests require the server-only service role key. Use HTTPS so the browser can generate a unique retry token. The visitor pages are /hi/seva and /en/seva. The status form is linked from the Services menu.

- Devotees can request puja or Rudrabhishek, discuss sponsoring a Bhandara or volunteer. They can share optional Sankalp information for rituals. No payment, SMS or email is generated.
- A saved request is pending. Ask the visitor to keep the private reference and use the original mobile number to look up the decision. The lookup returns only the category, status, confirmed time and visitor-facing note. An unchanged retry within the same form reuses the submission token. A new submission is a separate request.
- Owners and administrators use Puja & Seva Requests to review the queue. Filter scheduled appointments by day before agreeing a time. Shared slots are allowed for group activities. Call the visitor and select Approve and schedule with the agreed future time in IST. Notes are visible to the visitor. Returning a request to pending, declining or cancelling clears the scheduled time. Mark a service completed only after its start. Concurrent edits require a refresh.
- Test in staging with dummy data. Confirm an editor cannot view or update requests, an owner can schedule one, a wrong phone cannot retrieve it and two simultaneous admin edits cannot overwrite each other. Verify the visitor sees the agreed time and no private ritual fields on lookup.

## Phase 6 – Ashram operations

Apply [ashram-operations.sql](supabase/ashram-operations.sql) after the earlier migrations in a staging Supabase project. The migration requires btree_gist. Install dependencies with npm ci, including SheetJS from its pinned CDN URL. Run node scripts/check-visitor-upgrade.cjs and npm run build. Sign in as an owner or admin and open Ashram operations. Local preview and editor accounts do not have this panel.

- Donations use the verification date in India. Select a month or its calendar year. Only months with receipts appear. The review count covers open claims from every period. These reports cover recorded donations only.
- Paste UTR and amount columns from bank credits, without names or account details. Keep UTRs as text to preserve leading zeros. A match does not issue a receipt. Review duplicate claims and timing differences against the bank before using the existing donation review screen. The Excel download includes reference IDs and any displayed comparison. Store it privately.
- Add devotees manually or start from an open volunteer request with permission. Saving a directory entry does not approve the request. Deactivate a member from Edit after closing outstanding duties. Assigned shifts use Indian time. Cancel a shift before replacing it. Contact volunteers separately.
- Activity shows up to 100 recent changes by signed-in admins from migration time onward. It excludes reads, exports and service-role writes.
- Before release, verify an editor cannot access private tables, two overlapping assignments for one volunteer fail, adjacent shifts work, and deactivation is blocked until outstanding duties are closed. Confirm a test receipt appears once in the report and the status change appears in Activity.

## Phase 7 – Mobile app and reminders

Use HTTPS or localhost with a production build. Open App and data settings from the mobile menu or scroll to the footer. Supported browsers may offer installation. The app starts in Hindi and includes darshan and event shortcuts. Low data also follows the browser's Save-Data preference until the visitor chooses a mode.

The worker stores only the offline shell, its script and one icon. Public contact details and up to 30 dated upcoming events are saved locally by language when the corresponding pages are viewed. Open Events online first. After the worker activates, disconnect and reload a public URL to check the timestamped fallback. Other pages and forms require a connection. Bump the worker cache version when changing offline assets. Event detail pages offer an all-day calendar download with a previous-day alarm. Calendar clients may ignore alarms. Imported entries do not track later changes.

### Optional push activation

1. Apply supabase/event-reminders.sql after the base schema. Use a separate staging database and test device first. The website server needs the Supabase service role already used for visitor forms.
2. Generate a VAPID pair once in a trusted environment with `npx web-push@3.6.7 generate-vapid-keys`. Set NEXT_PUBLIC_VAPID_PUBLIC_KEY in the website build environment. Keep the private key out of the website and source control.
3. Set VAPID_PUBLIC_KEY (same public value), VAPID_PRIVATE_KEY, VAPID_SUBJECT (a monitored mailto URI), and a random REMINDER_JOB_SECRET as Supabase function secrets. Deploy with `supabase functions deploy event-reminders` with JWT verification enabled. The Deno function has its own dependencies outside the Next build.
4. Rebuild the site. Opt in on a staging device. Create a published upcoming test event for tomorrow in India and invoke the function via POST with an authorized bearer JWT and x-job-secret. Check the language, event link, repeated invocation, and unsubscribe. Do not use production subscribers for tests.
5. For automatic delivery, enable Supabase Cron, pg_net and Vault. Store mmg_function_url (full HTTPS endpoint ending in /functions/v1/event-reminders), mmg_anon_jwt (project anon JWT, not the service role), and mmg_job_secret (same as REMINDER_JOB_SECRET) in Vault. Apply supabase/schedule-reminders.sql only when ready to send. To stop, run `select cron.unschedule('mmg-tomorrow-events');`. Keep the unsubscribe endpoint available.
6. The job processes 40 subscriptions per batch, up to 1,440 attempts per scheduled morning. It groups up to five event titles for the next day. Check job responses for errors and adjust capacity before exceeding that limit. Completion is recorded after provider acceptance. Delivery depends on browser and device settings.

## Phase 8 – Release checks and recovery

- The supplied favicon was a JPEG. assets/ashram-original.jpg preserves it exactly. Run `node scripts/brand.mjs` and `npm run generate:og` to regenerate favicon, mobile icons and sharing artwork. Older SVGs are archived in assets/legacy-brand. The original 404 HTML is retained. Both localized error routes use the extracted illustration in public/brand/shiv-darshan.svg.
- Set NEXT_PUBLIC_SITE_URL to the canonical HTTPS site origin. Run `npm ci`, `npm run check:release`, `npm run typecheck` and `npm run build` before deployment. The release checks mock the notification service. They send no notifications.
- On staging check /robots.txt, /sitemap.xml, /manifest.webmanifest, /favicon.ico, both languages and a missing path including a .html suffix. Confirm the custom 404 page, language-specific links, offline retry, and that the admin and API routes never display cached content. Check real installation, opt-in, revocation and permissions on target devices before enabling the schedule.
