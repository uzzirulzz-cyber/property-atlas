import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Trash2 } from 'lucide-react';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import { useAuth } from '@/context/AuthContext';
import { deleteMyListing, fetchMyListings } from '@/lib/listings';
import { fmtPrice } from '@/data/estate';
import type { Listing } from '@/types/estate';

export default function MyListings() {
  const { user, configured } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetchMyListings(user.id).then((l) => { setListings(l); setLoading(false); });
  }, [user]);

  const onDelete = async (id: string) => {
    await deleteMyListing(id);
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-4xl px-5 pb-24 pt-36 md:px-10">
        <p className="text-[10px] tracking-luxe uppercase text-gold">Your Dashboard</p>
        <h1 className="font-display mt-4 text-3xl md:text-4xl">My Listings</h1>

        {!configured ? (
          <p className="mt-8 text-sm text-white/60">Supabase isn\u2019t connected yet \u2014 see README.md.</p>
        ) : !user ? (
          <p className="mt-8 text-sm text-white/60">
            <Link to="/sign-in" className="text-gold-bright hover:underline">Sign in</Link> to see your listings.
          </p>
        ) : loading ? (
          <p className="mt-8 text-sm text-white/40">Loading\u2026</p>
        ) : listings.length === 0 ? (
          <div className="mt-8 text-sm text-white/60">
            You haven\u2019t listed a property yet.{' '}
            <Link to="/list-property" className="text-gold-bright hover:underline">List one now</Link>.
          </div>
        ) : (
          <div className="mt-10 space-y-0 border-t border-line">
            {listings.map((l) => (
              <div key={l.id} className="flex items-center justify-between gap-6 border-b border-line py-6">
                <div>
                  <h2 className="font-display text-xl">{l.title}</h2>
                  <p className="mt-1 text-sm text-white/50">{l.city}, {l.state} \u2014 {l.listingType === 'rent' ? `${fmtPrice(l.price)}/mo` : fmtPrice(l.price)}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-label text-gold-bright">{l.status}</p>
                </div>
                <button
                  onClick={() => onDelete(l.id)}
                  className="flex items-center gap-2 border border-line px-4 py-2 text-[11px] tracking-label uppercase text-white/60 hover:border-red-400 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
