import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

// When env vars are missing (e.g. first run before Supabase is connected), we
// export `null` instead of throwing, so the storefront still renders with seed
// data. Signup / login / "List Your Property" will show a clear setup message
// instead of crashing. See README.md "Connecting Supabase".
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;
