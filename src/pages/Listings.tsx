import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, Search } from 'lucide-react';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import PropertyCard from '@/components/storefront/PropertyCard';
import { useEstate } from '@/store/EstateStore';
import type { Listing } from '@/types/estate';

const TYPES = ['all', 'house', 'apartment', 'condo', 'townhouse', 'cabin', 'land'] as const;
const SORTS = [
  { id: 'price-desc', label: 'Price · High to Low' },
  { id: 'price-asc', label: 'Price · Low to High' },
  { id: 'area-desc', label: 'Area · Largest' },
  { id: 'newest', label: 'Recently Listed' },
] as const;

/** Stylized world map: graticule lines + dotted landmass feel, listings as pulsing gold nodes. */
function EstateMap({ listings, onPick }: { listings: Listing[]; onPick: (id: string) => void }) {
  return (
    <div className="relative overflow-hidden border border-line bg-[var(--navy)]">
      <svg viewBox="0 0 100 60" className="block h-auto w-full" aria-hidden>
        <defs>
          <radialGradient id="mapglow" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#24394f" />
            <stop offset="100%" stopColor="#101a28" />
          </radialGradient>
        </defs>
        <rect width="100" height="60" fill="url(#mapglow)" />
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`v${i}`} x1={i * 10} y1="0" x2={i * 10} y2="60" stroke="rgba(175,145,95,0.10)" strokeWidth="0.08" />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 10} x2="100" y2={i * 10} stroke="rgba(175,145,95,0.10)" strokeWidth="0.08" />
        ))}
        {/* abstract continents */}
        <g fill="rgba(175,145,95,0.14)">
          <path d="M14 18 Q20 12 30 14 Q34 20 28 26 Q20 30 15 25 Q12 21 14 18 Z" />
          <path d="M24 34 Q30 32 33 38 Q32 48 27 50 Q22 45 24 34 Z" />
          <path d="M40 12 Q50 8 58 13 Q60 20 52 23 Q44 22 40 12 Z" />
          <path d="M46 28 Q54 26 57 32 Q56 44 50 47 Q45 40 46 28 Z" />
          <path d="M62 20 Q74 14 84 20 Q88 28 78 32 Q68 32 62 20 Z" />
          <path d="M80 40 Q88 38 90 46 Q86 52 80 50 Q77 45 80 40 Z" />
        </g>
        {/* flow lines between hubs */}
        <g stroke="rgba(212,181,126,0.35)" strokeWidth="0.18" fill="none" strokeDasharray="1 1.4">
          <path d="M28 38 Q40 20 52 26" />
          <path d="M52 26 Q66 34 78 30" />
          <path d="M44 16 Q36 26 28 38" />
          <path d="M78 30 Q84 40 84 45" />
        </g>
      </svg>
      {listings.map((l) => (
        <button
          key={l.id}
          onClick={() => onPick(l.id)}
          title={`${l.title} — ${l.city}`}
          className="group absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${l.coordinates.x}%`, top: `${l.coordinates.y}%` }}
        >
          <span className={`pulse-dot block h-3 w-3 rotate-45 border ${l.status === 'sold' ? 'border-white/40 bg-white/30' : 'border-gold-bright bg-gold'} transition-transform duration-200 group-hover:scale-150`} />
          <span className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap border border-line bg-[var(--ink)]/95 px-2.5 py-1 text-[10px] tracking-label uppercase text-cream opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            {l.title} · {l.city}
          </span>
        </button>
      ))}
      <div className="absolute left-4 top-4 text-[10px] tracking-label uppercase text-white/50">
        {listings.length} Listings · Updated Daily
      </div>
    </div>
  );
}

export default function Listings() {
  const { listings } = useEstate();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [type, setType] = useState<(typeof TYPES)[number]>((params.get('type') as never) || 'all');
  const [maxPrice, setMaxPrice] = useState(35);
  const [sort, setSort] = useState<(typeof SORTS)[number]['id']>('price-desc');

  const filtered = useMemo(() => {
    let out = listings.filter((l) => {
      if (type !== 'all' && l.type !== type) return false;
      if (l.price > maxPrice * 1e6) return false;
      const q = query.trim().toLowerCase();
      if (q && ![l.title, l.city, l.country, l.address].join(' ').toLowerCase().includes(q)) return false;
      return true;
    });
    out = [...out].sort((a, b) => {
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'area-desc') return b.area - a.area;
      return b.postedAt.localeCompare(a.postedAt);
    });
    return out;
  }, [listings, query, type, maxPrice, sort]);

  const pickFromMap = (id: string) => {
    setParams({ focus: id });
    document.getElementById(`listing-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const focusId = params.get('focus');

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-[1500px] px-5 pb-24 pt-28 md:px-10">
        <Link to="/" className="flex items-center gap-2 text-[11px] tracking-label uppercase text-white/50 hover:text-gold-bright">
          <ArrowLeft className="h-4 w-4" /> Home
        </Link>
        <h1 className="font-display mt-4 text-4xl md:text-5xl">Homes for Sale &amp; Rent</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60">
          Filter by state, property type, rent or sale, and price. Reach out directly to the listing agent or owner.
        </p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[300px_1fr]">
          {/* Filter rail */}
          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold" strokeWidth={1.5} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city or address…"
                className="w-full border border-line bg-[var(--navy)] py-3 pl-10 pr-3 text-sm text-white placeholder:text-white/35 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <p className="text-[10px] tracking-label uppercase text-gold">Typology</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={`border px-3.5 py-1.5 text-[11px] tracking-label uppercase transition-colors duration-150 ${
                      type === t ? 'border-gold bg-gold text-[var(--ink)]' : 'border-line text-white/60 hover:border-gold/70 hover:text-gold-bright'
                    }`}
                  >
                    {t === 'all' ? 'All' : t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <p className="text-[10px] tracking-label uppercase text-gold">Max Price</p>
                <p className="font-display text-lg text-cream">${maxPrice}M</p>
              </div>
              <input
                type="range" min={5} max={35} step={1} value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="mt-3 w-full accent-[#af915f]"
                aria-label="Maximum price in millions"
              />
              <div className="mt-1 flex justify-between text-[10px] text-white/40"><span>$5M</span><span>$35M</span></div>
            </div>

            <div>
              <p className="text-[10px] tracking-label uppercase text-gold">Sort</p>
              <div className="mt-3 space-y-1">
                {SORTS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSort(s.id)}
                    className={`block w-full border-l-2 py-1.5 pl-3 text-left text-[12px] tracking-wide transition-colors ${
                      sort === s.id ? 'border-gold text-gold-bright' : 'border-white/15 text-white/55 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Results */}
          <div>
            <EstateMap listings={listings.filter((l) => l.status !== 'sold')} onPick={pickFromMap} />
            <p className="mt-6 text-[11px] tracking-label uppercase text-white/45">
              {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'}
            </p>
            {filtered.length === 0 ? (
              <div className="mt-6 border border-dashed border-line p-16 text-center">
                <p className="font-display text-2xl text-white/70">No listings match your criteria</p>
                <p className="mt-2 text-sm text-white/45">Adjust the price ceiling or clear the search to widen the collection.</p>
                <button
                  onClick={() => { setQuery(''); setType('all'); setMaxPrice(35); }}
                  className="mt-6 border border-gold px-6 py-2.5 text-[11px] tracking-label uppercase text-gold-bright hover:bg-gold hover:text-[var(--ink)]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((l) => (
                  <div key={l.id} id={`listing-${l.id}`} className={focusId === l.id ? 'ring-1 ring-gold' : ''}>
                    <PropertyCard listing={l} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
