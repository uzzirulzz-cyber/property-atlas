-- Property Atlas — Supabase schema
-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Safe to re-run on a fresh project. On an EXISTING project that already has
-- the old listings/profiles tables, use supabase/migrate-v1-to-v2.sql instead.

-- Profiles: one row per signed-up user, created automatically on signup.
-- is_admin gates the /admin suite and all admin-only writes (enforced by RLS).
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Admin check used by the RLS policies below. security definer so it can read
-- public.profiles without tripping RLS recursion; stable so it is evaluated
-- once per statement.
create or replace function public.is_admin()
returns boolean as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$ language sql stable security definer;

-- Listings: ONE table for both sources of properties.
--   source = 'managed' : admin-owned inventory (the seed demo listings below,
--                        plus anything created/edited in the admin suite).
--                        Public read, admin-only write. Admin edits go live
--                        for every visitor.
--   source = 'user'    : submitted through "List Your Property" after signup.
--                        Public read, owner-only write.
create table if not exists public.listings (
  id text primary key,
  owner_id uuid references auth.users(id) on delete set null,
  source text not null default 'user' check (source in ('managed', 'user')),
  title text not null,
  description text not null default '',
  address text not null,
  city text not null,
  state text not null,
  country text not null default 'United States',
  listing_type text not null check (listing_type in ('sale', 'rent')),
  property_type text not null check (property_type in ('house','apartment','condo','townhouse','cabin','land')),
  price numeric not null check (price >= 0),
  beds int not null default 0,
  baths int not null default 0,
  area int not null default 0,
  plot int,
  year_built int,
  images text[] not null default '{}',
  amenities text[] not null default '{}',
  status text not null default 'available' check (status in ('available','under-offer','sold','new')),
  featured boolean not null default false,
  views int not null default 0,
  agent_id text not null default '',
  coordinates jsonb not null default '{"x":50,"y":40}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.listings enable row level security;

create policy "Listings are viewable by everyone"
  on public.listings for select
  using (true);

create policy "Users can insert their own listings"
  on public.listings for insert
  with check (
    (source = 'user' and auth.uid() = owner_id)
    or public.is_admin()
  );

create policy "Users can update their own listings"
  on public.listings for update
  using (
    public.is_admin()
    or (source = 'user' and auth.uid() = owner_id)
  );

create policy "Users can delete their own listings"
  on public.listings for delete
  using (
    public.is_admin()
    or (source = 'user' and auth.uid() = owner_id)
  );

create index if not exists listings_owner_id_idx on public.listings (owner_id);
create index if not exists listings_created_at_idx on public.listings (created_at desc);

-- Leads: contact-form inquiries from the listing detail page.
-- Anyone (even signed-out visitors) can submit; only admins can read or
-- update the pipeline.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  listing_id text references public.listings(id) on delete set null,
  message text not null default '',
  status text not null default 'new' check (status in ('new','contacted','viewing','offer','closed')),
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;

create policy "Anyone can submit an inquiry"
  on public.leads for insert
  with check (true);

create policy "Admins can read inquiries"
  on public.leads for select
  using (public.is_admin());

create policy "Admins can update inquiries"
  on public.leads for update
  using (public.is_admin());

create index if not exists leads_created_at_idx on public.leads (created_at desc);

-- Listing photos: public bucket for "List Your Property" uploads.
-- Public read (photos must render on the storefront); signed-in users can
-- upload under their own uid/ folder; admins can manage everything.
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

create policy "Listing photos are publicly readable"
  on storage.objects for select
  using (bucket_id = 'listing-photos');

create policy "Signed-in users can upload listing photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Owners and admins can manage listing photos"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

create policy "Owners and admins can delete listing photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- Making someone an admin (after they have signed up once):
--   update public.profiles set is_admin = true where id =
--     (select id from auth.users where email = 'you@example.com');
-- The first admin must be granted with this SQL in the dashboard; afterwards
-- any admin can manage listings and inquiries from the /admin suite.

-- Seed inventory: the demo listings from src/data/estate.ts, inserted as
-- managed rows so the storefront shows the same data whether or not the
-- database has been edited yet. Admin edits overwrite these rows in place.
insert into public.listings (
  id, title, description, address, city, state, country,
  listing_type, property_type, price, beds, baths, area, plot, year_built,
  images, amenities, status, featured, views, agent_id, coordinates, created_at,
  owner_id, source
)
select v.*, null, 'managed' from (values
('pa-001', 'Turnagain Arm View Home', 'A sunlit hillside home overlooking Turnagain Arm, with floor-to-ceiling windows framing the inlet and the Chugach peaks beyond. Radiant-heat floors, an attached heated garage built for Alaska winters, and a lower-level in-law suite with its own entrance.', '4210 Bore Tide Way', 'Anchorage', 'Alaska', 'United States', 'sale', 'house', 589000, 4, 3, 2950, 14500, 2014, array['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?q=80&w=1600&auto=format&fit=crop']::text[], array['Mountain View', 'Radiant Floor Heat', 'Heated Garage', 'In-Law Suite', 'Wood Stove', 'Fenced Yard']::text[], 'available', true, 1840, 'a1', '{"x":18,"y":20}'::jsonb, '2026-11-14'::date),
('pa-002', 'Capitol Hill Craftsman', 'A fully restored 1911 craftsman two blocks from the park, with original fir trim, a chef’s kitchen opening to a south-facing deck, and a finished basement ADU currently rented at $1,850/mo.', '1118 15th Ave E', 'Seattle', 'Washington', 'United States', 'sale', 'house', 1150000, 3, 2, 2100, null, 1911, array['https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1600&auto=format&fit=crop']::text[], array['ADU / Rental Unit', 'South-Facing Deck', 'Original Woodwork', 'Walk Score 94', 'EV Charger']::text[], 'new', true, 2910, 'a2', '{"x":30,"y":36}'::jsonb, '2026-12-01'::date),
('pa-003', 'Downtown Juneau Loft', 'A walkable downtown loft above the harbor, steps from the Capitol and the cruise dock. Open-plan living, in-unit laundry, and a covered parking stall — rare downtown. Twelve-month lease, utilities not included.', '215 Seward St, Unit 4', 'Juneau', 'Alaska', 'United States', 'rent', 'condo', 2400, 1, 1, 820, null, 2005, array['https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1600&auto=format&fit=crop']::text[], array['Harbor View', 'In-Unit Laundry', 'Covered Parking', 'Walk to Downtown']::text[], 'available', true, 960, 'a3', '{"x":20,"y":48}'::jsonb, '2026-12-05'::date),
('pa-004', 'Wasilla Homestead Cabin', 'Two acres backing onto state land, with a log-built main cabin, a detached shop with RV bay, and a seasonal creek. Wired for a generator transfer switch; well and septic both serviced in 2025.', '3750 Settlers Bay Dr', 'Wasilla', 'Alaska', 'United States', 'sale', 'cabin', 415000, 3, 2, 1820, 87120, 1998, array['https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?q=80&w=1600&auto=format&fit=crop']::text[], array['2 Acres', 'Detached Shop', 'RV Bay', 'Generator Ready', 'Creek Frontage']::text[], 'available', false, 1320, 'a4', '{"x":16,"y":18}'::jsonb, '2026-10-22'::date),
('pa-005', 'South Congress Modern', 'A low-maintenance modern townhouse minutes from South Congress, with a private rooftop deck, attached garage, and smart-home controls throughout. Pets considered case by case.', '1902 S 5th St', 'Austin', 'Texas', 'United States', 'rent', 'townhouse', 3200, 2, 2, 1350, null, 2019, array['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600585152915-d208bec867a1?q=80&w=1600&auto=format&fit=crop']::text[], array['Rooftop Deck', 'Attached Garage', 'Smart Thermostat', 'Pet Friendly']::text[], 'available', false, 2040, 'a3', '{"x":48,"y":68}'::jsonb, '2026-11-30'::date),
('pa-006', 'Lake Union Floating Home', 'A floating home on a quiet dock with unobstructed skyline views, a wood-burning fireplace, and a shared moorage with kayak storage. Rare opportunity on one of Seattle’s original floating-home docks.', '2460 Westlake Ave N, Dock C', 'Seattle', 'Washington', 'United States', 'sale', 'house', 975000, 2, 2, 1480, null, 2008, array['https://images.unsplash.com/photo-1600121848594-d8644e57abab?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=1600&auto=format&fit=crop']::text[], array['Water Frontage', 'Shared Moorage', 'Fireplace', 'Kayak Storage']::text[], 'under-offer', false, 3110, 'a2', '{"x":30,"y":36}'::jsonb, '2026-10-18'::date),
('pa-007', 'Girdwood Ski-In Condo', 'Ski-in/ski-out at Alyeska, with a private balcony facing the tram and glacier beyond. Rented short-term through the resort program for the past three winters — financials available on request.', '1000 Arlberg Ave, Unit 212', 'Girdwood', 'Alaska', 'United States', 'sale', 'condo', 525000, 2, 2, 1050, null, 2002, array['https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?q=80&w=1600&auto=format&fit=crop']::text[], array['Ski-In/Ski-Out', 'Resort Rental Program', 'Glacier View', 'Shared Hot Tub']::text[], 'available', true, 2480, 'a1', '{"x":20,"y":24}'::jsonb, '2026-11-08'::date),
('pa-008', 'Fairbanks Homestead Acreage', 'Five cleared acres along the aurora-viewing corridor east of Fairbanks, with a well-maintained farmhouse, a 30x40 pole barn, and mature spruce along the property line.', '1455 Chena Hot Springs Rd', 'Fairbanks', 'Alaska', 'United States', 'sale', 'house', 289000, 3, 1, 1540, 217800, 1985, array['https://images.unsplash.com/photo-1580587771525-78b9dba3b914?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600047509358-9dc75507daeb?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1600&auto=format&fit=crop']::text[], array['5 Acres', 'Pole Barn', 'Aurora Viewing', 'Wood/Oil Dual Heat']::text[], 'available', false, 870, 'a4', '{"x":55,"y":8}'::jsonb, '2026-09-27'::date),
('pa-009', 'Denver Highlands Bungalow', 'Sold in 9 days — a fully updated Highlands bungalow with a detached studio, kept here as a record of recent neighborhood pricing.', '3715 Vallejo St', 'Denver', 'Colorado', 'United States', 'sale', 'house', 695000, 3, 2, 1680, null, 1948, array['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=1600&auto=format&fit=crop']::text[], array['Detached Studio', 'Updated Kitchen', 'Mountain Views']::text[], 'sold', false, 1980, 'a2', '{"x":42,"y":60}'::jsonb, '2026-08-08'::date),
('pa-010', 'Eagle River Family Home', 'A family-sized rental on a quiet cul-de-sac, with a fenced yard, attached garage, and a short walk to Eagle River schools. Available for a 12-month lease starting January.', '18520 Eagle River Rd', 'Eagle River', 'Alaska', 'United States', 'rent', 'house', 2650, 4, 2, 2100, null, 2001, array['https://images.unsplash.com/photo-1600585152915-d208bec867a1?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=1600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1600&auto=format&fit=crop']::text[], array['Fenced Yard', 'Attached Garage', 'Near Schools', 'Storage Shed']::text[], 'available', false, 640, 'a3', '{"x":20,"y":20}'::jsonb, '2026-12-02'::date)) as v(id, title, description, address, city, state, country,
       listing_type, property_type, price, beds, baths, area, plot, year_built,
       images, amenities, status, featured, views, agent_id, coordinates, created_at)
on conflict (id) do nothing;
