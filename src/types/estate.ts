export type ListingStatus = 'available' | 'under-offer' | 'sold' | 'new';

export interface Listing {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string; // US state or 'Alaska'
  country: string;
  price: number;
  listingType: 'sale' | 'rent';
  beds: number;
  baths: number;
  area: number; // sqft
  plot?: number; // sqft
  yearBuilt: number;
  type: 'house' | 'apartment' | 'condo' | 'townhouse' | 'cabin' | 'land';
  status: ListingStatus;
  featured: boolean;
  images: string[];
  description: string;
  amenities: string[];
  agentId: string;
  coordinates: { x: number; y: number }; // position on stylized map, 0-100
  views: number;
  postedAt: string;
  ownerId?: string; // Supabase auth user id, set when a user submits their own listing
  source?: 'seed' | 'user' | 'managed'; // 'user' = submitted via List Your Property; 'managed' = stored in Supabase (admin-edited or seeded)
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  photo: string;
  dealsClosed: number;
  specialty: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  listingId: string | null;
  message: string;
  status: 'new' | 'contacted' | 'viewing' | 'offer' | 'closed';
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  text: string;
  time: string;
  kind: 'listing' | 'lead' | 'sale' | 'system';
}
