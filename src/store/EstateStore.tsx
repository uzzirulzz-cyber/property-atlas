import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Lead, Listing } from '@/types/estate';
import { SEED_LEADS, SEED_LISTINGS } from '@/data/estate';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  deleteListingById,
  fetchAllListings,
  fetchLeads,
  submitLead,
  updateLeadStatus,
  upsertManagedListing,
} from '@/lib/listings';
import { useAuth } from '@/context/AuthContext';

interface EstateState {
  listings: Listing[];
  leads: Lead[];
  addInquiry: (lead: Omit<Lead, 'id' | 'status' | 'createdAt'>) => void;
  saveListing: (listing: Listing) => void;
  deleteListing: (id: string) => void;
  setLeadStatus: (id: string, status: Lead['status']) => void;
  totalValue: number;
  activeListings: number;
}

const EstateContext = createContext<EstateState | null>(null);

function load<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch { /* fall through to seed */ }
  return seed;
}

export function EstateProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const configured = isSupabaseConfigured;

  // Supabase is the source of truth when connected: admin edits and contact
  // form inquiries are real rows, live for every visitor. Without Supabase we
  // fall back to the seed data persisted in localStorage (demo mode).
  const [listings, setListings] = useState<Listing[]>(() => (configured ? SEED_LISTINGS : load('ae:listings', SEED_LISTINGS)));
  const [leads, setLeads] = useState<Lead[]>(() => (configured ? SEED_LEADS : load('ae:leads', SEED_LEADS)));

  useEffect(() => {
    if (!configured) return;
    fetchAllListings().then((rows) => { if (rows.length) setListings(rows); });
    fetchLeads().then((rows) => { if (rows.length) setLeads(rows); });
  }, [configured]);

  useEffect(() => {
    if (configured) return;
    localStorage.setItem('ae:listings', JSON.stringify(listings));
    localStorage.setItem('ae:leads', JSON.stringify(leads));
  }, [listings, leads, configured]);

  const value = useMemo<EstateState>(() => ({
    listings,
    leads,
    addInquiry: (lead) => {
      setLeads((prev) => [{
        ...lead,
        id: `ld-${Date.now().toString(36)}`,
        status: 'new',
        createdAt: new Date().toISOString().slice(0, 10),
      }, ...prev]);
      if (configured) void submitLead(lead);
    },
    saveListing: (listing) => {
      const saved: Listing = listing.id
        ? listing
        : { ...listing, id: `ae-${Date.now().toString(36)}` };
      setListings((prev) =>
        prev.some((l) => l.id === saved.id)
          ? prev.map((l) => (l.id === saved.id ? saved : l))
          : [saved, ...prev],
      );
      if (configured) void upsertManagedListing(saved, user?.id ?? null);
    },
    deleteListing: (id) => {
      setListings((prev) => prev.filter((l) => l.id !== id));
      if (configured) void deleteListingById(id);
    },
    setLeadStatus: (id, status) => {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      if (configured) void updateLeadStatus(id, status);
    },
    totalValue: listings.reduce((s, l) => s + l.price, 0),
    activeListings: listings.filter((l) => l.status !== 'sold').length,
  }), [listings, leads, configured, user]);

  return <EstateContext.Provider value={value}>{children}</EstateContext.Provider>;
}

export function useEstate() {
  const ctx = useContext(EstateContext);
  if (!ctx) throw new Error('useEstate must be used within EstateProvider');
  return ctx;
}
