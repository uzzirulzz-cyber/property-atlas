import { supabase } from '@/lib/supabase';
import type { Lead, Listing } from '@/types/estate';

export interface ListingFormInput {
  title: string;
  description: string;
  address: string;
  city: string;
  state: string;
  listingType: 'sale' | 'rent';
  propertyType: Listing['type'];
  price: number;
  beds: number;
  baths: number;
  area: number;
  yearBuilt?: number;
  images: string[];
  amenities: string[];
}

// Maps a raw Supabase `listings` row into the shape every storefront page
// already renders (src/types/estate.ts Listing).
function mapRow(row: Record<string, unknown>): Listing {
  const coords = row.coordinates as { x?: number; y?: number } | null;
  return {
    id: String(row.id),
    title: String(row.title),
    address: String(row.address),
    city: String(row.city),
    state: String(row.state),
    country: String(row.country ?? 'United States'),
    price: Number(row.price),
    listingType: row.listing_type as 'sale' | 'rent',
    beds: Number(row.beds),
    baths: Number(row.baths),
    area: Number(row.area),
    plot: row.plot != null ? Number(row.plot) : undefined,
    yearBuilt: Number(row.year_built ?? new Date().getFullYear()),
    type: row.property_type as Listing['type'],
    status: row.status as Listing['status'],
    featured: Boolean(row.featured),
    images: (row.images as string[]) ?? [],
    description: String(row.description ?? ''),
    amenities: (row.amenities as string[]) ?? [],
    agentId: String(row.agent_id ?? ''),
    coordinates: { x: Number(coords?.x ?? 50), y: Number(coords?.y ?? 40) },
    views: Number(row.views ?? 0),
    postedAt: String(row.created_at).slice(0, 10),
    ownerId: row.owner_id ? String(row.owner_id) : undefined,
    source: row.source === 'managed' ? 'managed' : 'user',
  };
}

function mapLeadRow(row: Record<string, unknown>): Lead {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone ?? ''),
    listingId: row.listing_id ? String(row.listing_id) : null,
    message: String(row.message ?? ''),
    status: row.status as Lead['status'],
    createdAt: String(row.created_at).slice(0, 10),
  };
}

// Every listing in the database: admin-managed rows plus rows submitted by
// signed-up users through "List Your Property". RLS allows anyone to read.
export async function fetchAllListings(): Promise<Listing[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapRow);
}

export async function fetchMyListings(userId: string): Promise<Listing[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .eq('owner_id', userId)
    .eq('source', 'user')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapRow);
}

export async function createListing(input: ListingFormInput, ownerId: string): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet. Add your project URL and anon key to .env — see README.md.';
  const { error } = await supabase.from('listings').insert({
    id: `pa-${crypto.randomUUID()}`,
    owner_id: ownerId,
    source: 'user',
    title: input.title,
    description: input.description,
    address: input.address,
    city: input.city,
    state: input.state,
    listing_type: input.listingType,
    property_type: input.propertyType,
    price: input.price,
    beds: input.beds,
    baths: input.baths,
    area: input.area,
    year_built: input.yearBuilt ?? null,
    images: input.images,
    amenities: input.amenities,
  });
  return error ? error.message : null;
}

export async function deleteMyListing(id: string): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet.';
  const { error } = await supabase.from('listings').delete().eq('id', id);
  return error ? error.message : null;
}

// Admin suite: upsert any listing as a managed row, keyed by its listing id.
// Managed rows are visible to every visitor (public select policy), so admin
// edits go live site-wide instead of only in the admin's own browser.
export async function upsertManagedListing(listing: Listing, ownerId: string | null): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet.';
  const { error } = await supabase.from('listings').upsert({
    id: listing.id || `ae-${crypto.randomUUID()}`,
    owner_id: ownerId,
    source: 'managed',
    title: listing.title,
    description: listing.description,
    address: listing.address,
    city: listing.city,
    state: listing.state,
    country: listing.country,
    listing_type: listing.listingType,
    property_type: listing.type,
    price: listing.price,
    beds: listing.beds,
    baths: listing.baths,
    area: listing.area,
    plot: listing.plot ?? null,
    year_built: listing.yearBuilt,
    images: listing.images,
    amenities: listing.amenities,
    status: listing.status,
    featured: listing.featured,
    views: listing.views,
    agent_id: listing.agentId,
    coordinates: listing.coordinates,
    created_at: listing.postedAt ? `${listing.postedAt}T00:00:00Z` : new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  return error ? error.message : null;
}

export async function deleteListingById(id: string): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet.';
  const { error } = await supabase.from('listings').delete().eq('id', id);
  return error ? error.message : null;
}

// Uploads to the public `listing-photos` Storage bucket created by
// supabase/schema.sql and returns the public URL for use in listing.images.
export async function uploadListingImage(file: File, userId: string): Promise<{ url: string | null; error: string | null }> {
  if (!supabase) return { url: null, error: 'Supabase is not connected yet. Add your project URL and anon key to .env — see README.md.' };
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage
    .from('listing-photos')
    .upload(path, file, { contentType: file.type || 'image/jpeg' });
  if (error) return { url: null, error: error.message };
  const { data } = supabase.storage.from('listing-photos').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

// Contact form on the listing detail page. Public insert policy on `leads`;
// only admins can read or update (see schema.sql).
export async function submitLead(lead: Omit<Lead, 'id' | 'status' | 'createdAt'>): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet.';
  const { error } = await supabase.from('leads').insert({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    listing_id: lead.listingId,
    message: lead.message,
  });
  return error ? error.message : null;
}

export async function fetchLeads(): Promise<Lead[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map(mapLeadRow);
}

export async function updateLeadStatus(id: string, status: Lead['status']): Promise<string | null> {
  if (!supabase) return 'Supabase is not connected yet.';
  const { error } = await supabase.from('leads').update({ status }).eq('id', id);
  return error ? error.message : null;
}
