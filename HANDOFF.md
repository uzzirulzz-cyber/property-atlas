# Property Atlas — Buyer Handoff

## What's included

A complete real-estate marketplace storefront plus an admin suite:

- **Storefront** — home, searchable/filterable listings with map, listing detail
  with gallery and contact form, mortgage calculator, market news, agent profiles.
- **Accounts** — open email/password signup (Supabase Auth). Any signed-in user
  can publish a listing with real photo uploads and manage it under "My Listings".
- **Admin suite** (`#/admin`) — portfolio dashboard, listings management
  (create/edit/delete, live for every visitor), inquiry pipeline, analytics.
  Gated behind an `is_admin` flag; the footer link only appears for admins.
- **White-label config** — see below.

## First-time setup (≈15 minutes)

1. `npm install`, then `cp .env.example .env`.
2. Create a free project at [supabase.com](https://supabase.com).
3. Supabase dashboard → **SQL Editor → New query** → paste and run
   `supabase/schema.sql`. This creates:
   - `profiles` (with `is_admin`) + auto-profile-on-signup trigger,
   - one unified `listings` table (admin-managed + user-submitted rows),
   - `leads` (public submit, admin-only read/update),
   - the public `listing-photos` Storage bucket with upload policies,
   - the 10 demo listings as managed rows (safe to delete or edit later).
4. **Settings → API** → copy the Project URL and `anon` public key into `.env`.
5. Restart `npm run dev`.

Without Supabase the site still runs on bundled seed data (demo mode): admin
edits persist to `localStorage`, and signup/submission show a setup message.

### Making someone an admin

The first admin is granted with SQL (after that person has signed up once):

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'you@example.com');
```

Re-open `#/admin` (or refresh) — the suite unlocks. Row-level security
enforces this server-side; hiding links is only cosmetic.

By default Supabase requires email confirmation before first sign-in — disable
it in **Authentication → Providers → Email** for instant testing.

## Deploying (Cloudflare Pages)

```bash
npm run build           # outputs dist/
```

- **Direct upload:** Pages → Create project → Upload assets → drag `dist/`.
- **Git:** connect the repo; build command `npm run build`, output dir `dist`,
  and add the two `VITE_SUPABASE_*` variables (plus any `VITE_SITE_*` brand
  overrides) under **Settings → Environment variables**.
- Custom domain: **Pages project → Custom domains → Set up a domain**. If the
  zone's DNS is already on Cloudflare the record is added automatically.

Routing uses hash history, so no `_redirects`/SPA rewrite rules are needed.
Note: `.env` is only read at **build** time — after changing env vars on Pages,
trigger a rebuild (Deployments → Retry deployment).

## White-labeling

| What | Where |
|---|---|
| Site name in navbar / footer / admin sidebar | `VITE_SITE_NAME` env var (defaults in `src/config/brand.ts`) |
| Footer tagline | `VITE_SITE_TAGLINE` |
| Support email | `VITE_SUPPORT_EMAIL` |
| Browser `<title>` + meta description | `index.html` (two static strings — edit directly; no env substitution, so a build without `.env` never ships a broken title) |
| Colors / fonts | `src/index.css` (CSS vars: ink, navy, gold, cream) and `tailwind.config.js` |
| Logo mark | `Mountain` icon from lucide in `Navbar.tsx` / `Footer.tsx` / `AdminLayout.tsx` |
| PWA name/icons | `public/manifest.webmanifest`, `public/icon-*.png` |

## Data layer

- `src/lib/listings.ts` — typed Supabase access: `fetchAllListings`,
  `fetchMyListings`, `createListing`, `deleteMyListing`,
  `upsertManagedListing`, `deleteListingById`, `uploadListingImage`,
  `submitLead`, `fetchLeads`, `updateLeadStatus`.
- `src/store/EstateStore.tsx` — single store feeding storefront and admin.
  Supabase is the source of truth when configured; otherwise seed data +
  `localStorage`. Seed/demo content lives in `src/data/estate.ts`.
- **Upgrading an existing database:** if you ran the original (uuid-listings)
  schema, run `supabase/migrate-v1-to-v2.sql` once instead of `schema.sql`.

## Known limitations / next steps

- Admin revenue/traffic charts and the activity feed are demo series from
  `src/data/estate.ts`; listing stats, inquiries and inventory are real.
- `MARKET_NEWS` is static placeholder content — swap for a news API/RSS feed.
- No payments/billing wired (not needed for the current free-listing model).
- Seed photography is hot-linked from Unsplash CDN; user photos go to Supabase
  Storage. Admin-created listings accept an image URL.
- Contact inquiries are stored in `leads` and shown in the admin pipeline;
  no email notification is sent (add a Supabase Edge Function / webhook for that).
