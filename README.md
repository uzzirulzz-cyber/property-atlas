# Property Atlas — USA & Alaska Real Estate Marketplace

An open-signup real estate platform for the US and Alaska: buy, rent, list a property yourself,
estimate a mortgage payment, and read market news. Built with React 19, TypeScript, Vite, Tailwind
CSS and Supabase (Postgres + Auth + Storage).

**Buyer? Start with [HANDOFF.md](HANDOFF.md)** — setup, admin access, white-labeling, deployment.

## Run

```bash
npm install
cp .env.example .env     # then fill in your Supabase project values
npm run dev               # development
npm run build             # production -> dist/
npm run preview           # serve production build
```

## Connecting Supabase

Signup, login, "List Your Property" (with photo upload), the admin suite and the inquiry pipeline
all need a Supabase project. Without one, the site still runs on the bundled seed listings in demo
mode (admin edits persist to `localStorage`; account features show a setup message).

1. Create a free project at [supabase.com](https://supabase.com).
2. In the Supabase dashboard: **SQL Editor > New query**, paste the contents of
   `supabase/schema.sql`, and run it. This creates the `profiles` (with `is_admin`), `listings`
   and `leads` tables with row-level security, the public `listing-photos` Storage bucket, and
   seeds the 10 demo listings as admin-managed rows.
   (Already ran the old schema? See `supabase/migrate-v1-to-v2.sql` instead.)
3. In **Settings > API**, copy the Project URL and the `anon` public key into `.env`
   (see `.env.example`).
4. Restart `npm run dev`. Sign-up, sign-in, and property submission will now hit your real database.

By default Supabase requires email confirmation before first sign-in — turn this off in
**Authentication > Providers > Email** if you want instant access during testing.

## Structure

| Route | What it is |
|---|---|
| `#/` | Home — hero, market ticker, featured listings, local agents |
| `#/listings` | Searchable/filterable listings (state, property type, rent/sale, price) + live map |
| `#/listing/:id` | Listing detail — gallery, specs, amenities, financing, contact form |
| `#/mortgage-calculator` | Monthly payment estimator (principal, interest, tax, insurance) |
| `#/market-news` | Curated market news & insights |
| `#/list-property` | Open signup flow — any signed-in user can publish a listing with photos |
| `#/my-listings` | A user's own submitted listings, with delete |
| `#/sign-up`, `#/sign-in` | Supabase email/password auth |
| `#/advisors` | Agent profiles with contact links |
| `#/admin` | Admin suite (admins only) — portfolio stats, revenue/traffic charts, activity feed |
| `#/admin/listings` | Inventory table — admin edits are saved to Supabase, live for every visitor |
| `#/admin/leads` | Inquiry pipeline backed by the real `leads` table |
| `#/admin/analytics` | Charts over the live portfolio |

## Data layer

One Supabase `listings` table holds both kinds of rows (`src/lib/listings.ts`):

- **Managed listings** (`source = 'managed'`) — the admin's inventory, seeded from
  `src/data/estate.ts`. Public read; admin-only write via RLS. Editing in `#/admin/listings`
  updates the live site for everyone.
- **User-submitted listings** (`source = 'user'`) — created through `#/list-property` after a
  user signs up. Public read; only the owner (or an admin) can edit/delete, enforced by RLS.

When Supabase isn't configured, `src/store/EstateStore.tsx` falls back to the bundled seed data
persisted in `localStorage` so the whole UI still works offline as a demo.

Contact-form inquiries go to the `leads` table (anyone can submit, only admins can read/update)
and appear in `#/admin/leads`. Photos uploaded in "List Your Property" go to the public
`listing-photos` Storage bucket.

Swap or extend either layer without touching page components: `EstateStore` exposes `listings`,
and `src/lib/listings.ts` has typed functions for every operation (see HANDOFF.md "Data layer").

## White-labeling

Set `VITE_SITE_NAME`, `VITE_SITE_TAGLINE`, `VITE_SUPPORT_EMAIL` in `.env` (defaults in
`src/config/brand.ts`), and edit the `<title>`/meta description in `index.html`.
Full table in HANDOFF.md "White-labeling".

## What to build next

The news feed in `src/data/estate.ts` (`MARKET_NEWS`) is static placeholder content — swap it for
a real news API or RSS source when you're ready. The mortgage calculator is a client-side estimate
only; no backend needed there. Admin revenue/traffic charts and the activity feed are demo series;
wire them to real analytics when you have traffic. No payments/billing are wired.

## Notes

- PWA: installable (manifest + service worker, network-first for HTML, cache-first for static assets).
- Photography via verified Unsplash CDN URLs for seed listings; user-submitted photos are uploaded
  to Supabase Storage.
- Routing uses hash history so every route is reachable from a static host (Cloudflare Pages,
  Vercel, Netlify, GitHub Pages) with no SPA rewrite rules.
- The admin suite is lazy-loaded: visitors never download its code or charting libraries.
