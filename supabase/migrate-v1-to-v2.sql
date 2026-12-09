-- Property Atlas — one-time migration from the original schema (uuid listings,
-- no leads, no storage) to the v2 schema used by this codebase.
--
-- Fresh projects: run supabase/schema.sql instead — do NOT run this file.
--
-- How to run: paste the WHOLE of supabase/schema.sql below this header in the
-- Supabase SQL editor, uncomment the DROP line, and execute once.
--
-- WARNING: uncommenting the DROP recreates public.listings — user-submitted
-- listings from the old schema are replaced by the managed seed inventory.
-- Back up first (Table Editor > Export) if you need to keep old rows.
-- Leads (new table) are preserved on re-runs.

-- drop table if exists public.listings cascade;

alter table public.profiles add column if not exists is_admin boolean not null default false;

-- Paste supabase/schema.sql here and run.
