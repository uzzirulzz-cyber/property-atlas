import { useState } from 'react';
import { Link } from 'react-router';
import { Loader2, X } from 'lucide-react';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import { useAuth } from '@/context/AuthContext';
import { createListing, uploadListingImage } from '@/lib/listings';

const PROPERTY_TYPES = ['house', 'apartment', 'condo', 'townhouse', 'cabin', 'land'] as const;
const US_STATES = [
  'Alaska', 'Washington', 'Oregon', 'California', 'Idaho', 'Montana', 'Colorado', 'Texas',
  'Arizona', 'Nevada', 'Utah', 'New York', 'Florida', 'Other',
];

export default function ListProperty() {
  const { user, configured } = useAuth();
  const [form, setForm] = useState({
    title: '', description: '', address: '', city: '', state: 'Alaska',
    listingType: 'sale' as 'sale' | 'rent', propertyType: 'house' as (typeof PROPERTY_TYPES)[number],
    price: '', beds: '', baths: '', area: '', yearBuilt: '', amenities: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onPickFiles = async (files: FileList | null) => {
    if (!files || !files.length || !user) return;
    setUploading(true);
    setError(null);
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      const { url, error: uploadErr } = await uploadListingImage(file, user.id);
      if (uploadErr) { setError(uploadErr); break; }
      if (url) urls.push(url);
    }
    setImages((prev) => [...prev, ...urls]);
    setUploading(false);
  };

  if (!configured) {
    return (
      <div className="min-h-screen bg-[var(--ink)]">
        <Navbar />
        <div className="mx-auto max-w-xl px-5 pb-24 pt-36 text-sm text-white/60 md:px-10">
          Supabase isn\u2019t connected yet, so listing submission is disabled in this preview.
          See README.md \u2014 "Connecting Supabase" \u2014 to enable it.
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--ink)]">
        <Navbar />
        <div className="mx-auto max-w-xl px-5 pb-24 pt-36 md:px-10">
          <h1 className="font-display text-3xl">Sign in to list a property</h1>
          <p className="mt-4 text-sm text-white/60">
            Listing is free and open to anyone. Create an account first, then come back here.
          </p>
          <div className="mt-6 flex gap-4">
            <Link to="/sign-up" className="border border-gold/60 px-5 py-3 text-[11px] tracking-label uppercase text-gold-bright hover:bg-gold hover:text-[var(--ink)]">Sign Up</Link>
            <Link to="/sign-in" className="border border-line px-5 py-3 text-[11px] tracking-label uppercase text-white/70 hover:border-white/40">Sign In</Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) { setError('Add at least one photo.'); return; }
    setBusy(true);
    setError(null);
    const err = await createListing({
      title: form.title,
      description: form.description,
      address: form.address,
      city: form.city,
      state: form.state,
      listingType: form.listingType,
      propertyType: form.propertyType,
      price: Number(form.price) || 0,
      beds: Number(form.beds) || 0,
      baths: Number(form.baths) || 0,
      area: Number(form.area) || 0,
      yearBuilt: form.yearBuilt ? Number(form.yearBuilt) : undefined,
      images,
      amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean),
    }, user.id);
    setBusy(false);
    if (err) setError(err);
    else setDone(true);
  };

  const field = 'mt-2 w-full border border-line bg-transparent px-4 py-3 text-sm outline-none focus:border-gold';
  const label = 'text-[11px] tracking-label uppercase text-white/50';

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-2xl px-5 pb-24 pt-36 md:px-10">
        <p className="text-[10px] tracking-luxe uppercase text-gold">List Your Property</p>
        <h1 className="font-display mt-4 text-3xl md:text-4xl">Reach buyers &amp; renters across the US</h1>
        <p className="mt-4 text-sm text-white/60">Free to list. Your listing goes live immediately after submitting.</p>

        {done ? (
          <div className="mt-8 border border-gold/40 bg-navy/40 p-5 text-sm text-white/80">
            Your listing is live.{' '}
            <Link to="/my-listings" className="text-gold-bright hover:underline">View your listings</Link> or{' '}
            <Link to="/listings" className="text-gold-bright hover:underline">see it on the site</Link>.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label className={label}>Title</label>
              <input required value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Cozy 3-bed near downtown Anchorage" className={field} />
            </div>
            <div>
              <label className={label}>Description</label>
              <textarea required rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} className={field} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={label}>I\u2019m listing this for</label>
                <select value={form.listingType} onChange={(e) => set('listingType', e.target.value)} className={field}>
                  <option value="sale">Sale</option>
                  <option value="rent">Rent</option>
                </select>
              </div>
              <div>
                <label className={label}>Property type</label>
                <select value={form.propertyType} onChange={(e) => set('propertyType', e.target.value)} className={field}>
                  {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={label}>Street address</label>
              <input required value={form.address} onChange={(e) => set('address', e.target.value)} className={field} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={label}>City</label>
                <input required value={form.city} onChange={(e) => set('city', e.target.value)} className={field} />
              </div>
              <div>
                <label className={label}>State</label>
                <select value={form.state} onChange={(e) => set('state', e.target.value)} className={field}>
                  {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={label}>{form.listingType === 'rent' ? 'Rent per month ($)' : 'Price ($)'}</label>
                <input required type="number" min={0} value={form.price} onChange={(e) => set('price', e.target.value)} className={field} />
              </div>
              <div>
                <label className={label}>Year built</label>
                <input type="number" value={form.yearBuilt} onChange={(e) => set('yearBuilt', e.target.value)} className={field} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={label}>Beds</label>
                <input required type="number" min={0} value={form.beds} onChange={(e) => set('beds', e.target.value)} className={field} />
              </div>
              <div>
                <label className={label}>Baths</label>
                <input required type="number" min={0} value={form.baths} onChange={(e) => set('baths', e.target.value)} className={field} />
              </div>
              <div>
                <label className={label}>Area (sqft)</label>
                <input required type="number" min={0} value={form.area} onChange={(e) => set('area', e.target.value)} className={field} />
              </div>
            </div>
            <div>
              <label className={label}>Photos</label>
              {images.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-3">
                  {images.map((url, i) => (
                    <div key={url} className="relative h-20 w-28 overflow-hidden border border-line">
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                        aria-label="Remove photo"
                        className="absolute right-1 top-1 bg-black/60 p-1 text-white/80 hover:text-red-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label className={`mt-2 flex w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-line px-4 py-6 text-sm text-white/50 hover:border-gold ${uploading ? 'opacity-50' : ''}`}>
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {uploading ? 'Uploading…' : 'Click to add photos'}
                <input
                  type="file" accept="image/*" multiple className="hidden" disabled={uploading}
                  onChange={(e) => { onPickFiles(e.target.files); e.target.value = ''; }}
                />
              </label>
            </div>
            <div>
              <label className={label}>Amenities (comma-separated)</label>
              <input value={form.amenities} onChange={(e) => set('amenities', e.target.value)} placeholder="Garage, Fenced Yard, Mountain View" className={field} />
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit" disabled={busy || uploading}
              className="w-full border border-gold/60 py-3 text-[11px] tracking-label uppercase text-gold-bright transition-colors hover:bg-gold hover:text-[var(--ink)] disabled:opacity-40"
            >
              {busy ? 'Publishing\u2026' : 'Publish Listing'}
            </button>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
}
