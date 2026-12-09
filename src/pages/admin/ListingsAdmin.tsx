import { useState } from 'react';
import { Link } from 'react-router';
import { ExternalLink, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { fmtPrice } from '@/data/estate';
import { useEstate } from '@/store/EstateStore';
import type { Listing, ListingStatus } from '@/types/estate';

const empty: Omit<Listing, 'id'> = {
  title: '', address: '', city: '', state: 'Alaska', country: 'United States', listingType: 'sale', price: 450000, beds: 3, baths: 2,
  area: 1800, yearBuilt: 2020, type: 'house', status: 'available', featured: false,
  images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1600&auto=format&fit=crop'],
  description: '', amenities: [], agentId: 'a1', coordinates: { x: 50, y: 40 }, views: 0,
  postedAt: new Date().toISOString().slice(0, 10),
};

function ListingForm({ initial, onSave, onClose }: {
  initial: Listing | null;
  onSave: (l: Listing) => void;
  onClose: () => void;
}) {
  const [d, setD] = useState<Listing>(() => initial ?? ({ ...empty, id: '' }));
  const set = (k: keyof Listing, v: unknown) => setD((p) => ({ ...p, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-gold/40 bg-[var(--navy)] p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog" aria-modal="true" aria-label={initial ? 'Edit listing' : 'New listing'}
      >
        <div className="flex items-center justify-between">
          <p className="font-display text-xl">{initial ? 'Edit Residence' : 'New Residence'}</p>
          <button onClick={onClose} aria-label="Close" className="p-1 text-white/50 hover:text-gold-bright"><X className="h-5 w-5" /></button>
        </div>
        <form
          className="mt-5 grid grid-cols-2 gap-4"
          onSubmit={(e) => { e.preventDefault(); onSave({ ...d, price: Number(d.price), beds: Number(d.beds), baths: Number(d.baths), area: Number(d.area), yearBuilt: Number(d.yearBuilt) }); onClose(); }}
        >
          {[
            { k: 'title' as const, label: 'Title', full: true },
            { k: 'address' as const, label: 'Address' },
            { k: 'city' as const, label: 'City' },
            { k: 'country' as const, label: 'Country' },
            { k: 'price' as const, label: 'Price (USD)', num: true },
            { k: 'yearBuilt' as const, label: 'Year Built', num: true },
            { k: 'beds' as const, label: 'Beds', num: true },
            { k: 'baths' as const, label: 'Baths', num: true },
            { k: 'area' as const, label: 'Area ft²', num: true },
          ].map((f) => (
            <div key={f.k} className={f.full ? 'col-span-2' : ''}>
              <label className="text-[10px] tracking-label uppercase text-white/50">{f.label}</label>
              <input
                required type={f.num ? 'number' : 'text'}
                value={String(d[f.k])}
                onChange={(e) => set(f.k, f.num ? Number(e.target.value) : e.target.value)}
                className="mt-1.5 w-full border border-line bg-[var(--ink)] px-3 py-2 text-sm text-white focus:border-gold focus:outline-none"
              />
            </div>
          ))}
          <div>
            <label className="text-[10px] tracking-label uppercase text-white/50">Type</label>
            <select value={d.type} onChange={(e) => set('type', e.target.value)} className="mt-1.5 w-full border border-line bg-[var(--ink)] px-3 py-2 text-sm text-white focus:border-gold focus:outline-none">
              {['house', 'apartment', 'condo', 'townhouse', 'cabin', 'land'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] tracking-label uppercase text-white/50">Status</label>
            <select value={d.status} onChange={(e) => set('status', e.target.value as ListingStatus)} className="mt-1.5 w-full border border-line bg-[var(--ink)] px-3 py-2 text-sm text-white focus:border-gold focus:outline-none">
              {['available', 'new', 'under-offer', 'sold'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-[10px] tracking-label uppercase text-white/50">Image URL</label>
            <input required type="url" value={d.images[0]} onChange={(e) => set('images', [e.target.value])} className="mt-1.5 w-full border border-line bg-[var(--ink)] px-3 py-2 text-sm text-white focus:border-gold focus:outline-none" />
          </div>
          <div className="col-span-2">
            <label className="text-[10px] tracking-label uppercase text-white/50">Description</label>
            <textarea required rows={3} value={d.description} onChange={(e) => set('description', e.target.value)} className="mt-1.5 w-full resize-none border border-line bg-[var(--ink)] px-3 py-2 text-sm text-white focus:border-gold focus:outline-none" />
          </div>
          <div className="col-span-2">
            <label className="text-[10px] tracking-label uppercase text-white/50">Amenities (comma-separated)</label>
            <input value={d.amenities.join(', ')} onChange={(e) => set('amenities', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} className="mt-1.5 w-full border border-line bg-[var(--ink)] px-3 py-2 text-sm text-white focus:border-gold focus:outline-none" />
          </div>
          <label className="col-span-2 flex items-center gap-3 text-sm text-white/70">
            <input type="checkbox" checked={d.featured} onChange={(e) => set('featured', e.target.checked)} className="h-4 w-4 accent-[#af915f]" />
            Feature on storefront homepage
          </label>
          <div className="col-span-2 mt-2 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="border border-line px-6 py-2.5 text-[11px] tracking-label uppercase text-white/60 hover:text-white">Cancel</button>
            <button type="submit" className="bg-gold px-8 py-2.5 text-[11px] tracking-label uppercase text-[var(--ink)] hover:bg-gold-bright">
              {initial ? 'Save Changes' : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const badge: Record<ListingStatus, string> = {
  available: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/40',
  new: 'bg-cyan-300/15 text-cyan-200 border-cyan-300/40',
  'under-offer': 'bg-amber-400/15 text-amber-300 border-amber-400/40',
  sold: 'bg-white/10 text-white/50 border-white/20',
};

export default function ListingsAdmin() {
  const { listings, saveListing, deleteListing } = useEstate();
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Listing | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Listing | null>(null);

  const rows = listings.filter((l) => [l.title, l.city, l.country].join(' ').toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="p-5 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-label uppercase text-gold">Inventory</p>
          <h1 className="font-display mt-1 text-3xl">Listings Management</h1>
        </div>
        <button onClick={() => setCreating(true)} className="flex items-center gap-2 bg-gold px-5 py-2.5 text-[11px] tracking-label uppercase text-[var(--ink)] hover:bg-gold-bright">
          <Plus className="h-4 w-4" /> New Listing
        </button>
      </div>

      <div className="relative mt-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" strokeWidth={1.5} />
        <input
          value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search listings…"
          className="w-full border border-line bg-[var(--navy)] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/35 focus:border-gold focus:outline-none"
        />
      </div>

      <div className="mt-5 overflow-x-auto border border-line">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-[var(--navy)] text-[10px] tracking-label uppercase text-white/45">
              <th className="px-4 py-3 font-normal">Residence</th>
              <th className="px-4 py-3 font-normal">Market</th>
              <th className="px-4 py-3 font-normal">Price</th>
              <th className="px-4 py-3 font-normal">Specs</th>
              <th className="px-4 py-3 font-normal">Status</th>
              <th className="px-4 py-3 font-normal">Views</th>
              <th className="px-4 py-3 text-right font-normal">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(175,145,95,0.15)] bg-[#0d141f]">
            {rows.map((l) => (
              <tr key={l.id} className="transition-colors hover:bg-[var(--navy)]/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={l.images[0]} alt="" className="h-10 w-14 shrink-0 border border-line object-cover" />
                    <div>
                      <p className="font-display text-white">{l.title}</p>
                      <p className="text-[11px] text-white/40">{l.type} · est. {l.yearBuilt}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-white/65">{l.city}, {l.country}</td>
                <td className="px-4 py-3 text-cream">{fmtPrice(l.price)}</td>
                <td className="px-4 py-3 text-white/55">{l.beds}bd · {l.baths}ba · {(l.area / 1000).toFixed(1)}k ft²</td>
                <td className="px-4 py-3">
                  <span className={`border px-2 py-1 text-[10px] tracking-label uppercase ${badge[l.status]}`}>{l.status}</span>
                </td>
                <td className="px-4 py-3 text-white/55">{l.views.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link to={`/listing/${l.id}`} aria-label={`View ${l.title}`} className="p-2 text-white/50 hover:text-gold-bright"><ExternalLink className="h-4 w-4" /></Link>
                    <button onClick={() => setEditing(l)} aria-label={`Edit ${l.title}`} className="p-2 text-white/50 hover:text-gold-bright"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => setDeleting(l)} aria-label={`Delete ${l.title}`} className="p-2 text-white/50 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="bg-[#0d141f] px-4 py-10 text-center text-sm text-white/45">No listings match “{q}”.</p>
        )}
      </div>

      {(editing || creating) && (
        <ListingForm initial={editing} onSave={saveListing} onClose={() => { setEditing(null); setCreating(false); }} />
      )}

      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setDeleting(null)}>
          <div className="w-full max-w-md border border-red-400/40 bg-[var(--navy)] p-6" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Confirm deletion">
            <p className="font-display text-xl">Remove {deleting.title}?</p>
            <p className="mt-2 text-sm text-white/55">This removes the residence from the storefront and archive. This action cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setDeleting(null)} className="border border-line px-6 py-2.5 text-[11px] tracking-label uppercase text-white/60 hover:text-white">Cancel</button>
              <button
                onClick={() => { deleteListing(deleting.id); setDeleting(null); }}
                className="bg-red-500/90 px-6 py-2.5 text-[11px] tracking-label uppercase text-white hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
