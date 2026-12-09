import { Link } from 'react-router';
import { Bath, BedDouble, Maximize } from 'lucide-react';
import type { Listing } from '@/types/estate';
import { fmtPrice } from '@/data/estate';

const statusLabel: Record<Listing['status'], string> = {
  available: 'Available',
  'under-offer': 'Under Offer',
  sold: 'Sold',
  new: 'New',
};

export default function PropertyCard({ listing }: { listing: Listing }) {
  return (
    <Link
      to={`/listing/${listing.id}`}
      className="group block border border-line bg-[var(--navy)] transition-colors duration-200 hover:border-gold/70"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={listing.images[0]}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)]/70 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 border border-gold/50 bg-[var(--ink)]/70 px-3 py-1 text-[10px] tracking-label uppercase text-gold-bright backdrop-blur-sm">
          {statusLabel[listing.status]}
        </span>
        <span className="absolute right-4 top-4 bg-gold px-3 py-1 text-[11px] font-medium tracking-wide text-[var(--ink)]">
          {fmtPrice(listing.price)}
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl leading-snug text-white transition-colors duration-200 group-hover:text-gold-bright">
          {listing.title}
        </h3>
        <p className="mt-1 text-[12px] uppercase tracking-wide text-white/50">
          {listing.address} · {listing.city}, {listing.country}
        </p>
        <div className="mt-4 flex items-center gap-5 border-t border-line pt-4 text-[12px] text-white/70">
          <span className="flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-gold" strokeWidth={1.5} />{listing.beds}</span>
          <span className="flex items-center gap-1.5"><Bath className="h-4 w-4 text-gold" strokeWidth={1.5} />{listing.baths}</span>
          <span className="flex items-center gap-1.5"><Maximize className="h-4 w-4 text-gold" strokeWidth={1.5} />{listing.area.toLocaleString()} ft²</span>
          <span className="ml-auto text-[10px] tracking-label uppercase text-gold/80">{listing.type}</span>
        </div>
      </div>
    </Link>
  );
}
