import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Mountain } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BRAND } from '@/config/brand';

function Clock({ city, tz }: { city: string; tz: string }) {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () =>
      setTime(new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: tz }).format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [tz]);
  return (
    <div className="text-left">
      <p className="text-[10px] tracking-label uppercase text-white/45">{city}</p>
      <p className="mt-1 font-display text-xl text-cream tabular-nums">{time}</p>
    </div>
  );
}

export default function Footer() {
  const { isAdmin } = useAuth();

  return (
    <footer className="border-t border-line bg-[var(--navy)]">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-14 md:grid-cols-4 md:px-10">
        <div>
          <div className="flex items-center gap-3">
            <Mountain className="h-5 w-5 text-gold" strokeWidth={1.5} />
            <span className="font-display text-lg tracking-[0.1em]">{BRAND.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/55">
            {BRAND.tagline}
          </p>
        </div>
        <div>
          <p className="text-[10px] tracking-label uppercase text-gold">Browse</p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li><Link className="hover:text-gold-bright" to="/listings?listingType=sale">Homes for Sale</Link></li>
            <li><Link className="hover:text-gold-bright" to="/listings?listingType=rent">Homes for Rent</Link></li>
            <li><Link className="hover:text-gold-bright" to="/mortgage-calculator">Mortgage Calculator</Link></li>
            <li><Link className="hover:text-gold-bright" to="/market-news">Market News</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-[10px] tracking-label uppercase text-gold">Account</p>
          <ul className="mt-4 space-y-2.5 text-sm text-white/65">
            <li><Link className="hover:text-gold-bright" to="/list-property">List Your Property</Link></li>
            <li><Link className="hover:text-gold-bright" to="/my-listings">My Listings</Link></li>
            <li><Link className="hover:text-gold-bright" to="/advisors">Agents</Link></li>
            {isAdmin && <li><Link className="hover:text-gold-bright" to="/admin">Admin Suite</Link></li>}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-1">
          <Clock city="Anchorage" tz="America/Anchorage" />
          <Clock city="Seattle" tz="America/Los_Angeles" />
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-[11px] tracking-label uppercase text-white/35">
        © {new Date().getFullYear()} {BRAND.name}
      </div>
    </footer>
  );
}
