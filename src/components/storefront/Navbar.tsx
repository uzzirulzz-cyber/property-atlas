import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { Mountain } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BRAND } from '@/config/brand';

const links = [
  { to: '/listings', label: 'Buy & Rent' },
  { to: '/mortgage-calculator', label: 'Mortgage' },
  { to: '/market-news', label: 'Market News' },
  { to: '/advisors', label: 'Agents' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || location.pathname !== '/';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        solid ? 'bg-[var(--ink)]/92 backdrop-blur-md border-b border-line' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-5 md:px-10">
        <Link to="/" className="flex items-center gap-3 group">
          <Mountain className="h-5 w-5 text-gold transition-transform duration-300 group-hover:-translate-y-0.5" strokeWidth={1.5} />
          <span className="font-display text-lg tracking-[0.1em]">{BRAND.name}</span>
        </Link>
        <nav className="hidden items-center gap-9 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-[11px] tracking-label uppercase transition-colors duration-200 border-b pb-1 ${
                  isActive ? 'text-gold-bright border-gold' : 'text-white/65 border-transparent hover:text-white hover:border-white/40'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            to="/list-property"
            className="hidden md:inline-block border border-gold/60 px-5 py-2 text-[11px] tracking-label uppercase text-gold-bright transition-colors duration-200 hover:bg-gold hover:text-[var(--ink)]"
          >
            List Your Property
          </Link>
          {user ? (
            <button
              onClick={() => { signOut(); navigate('/'); }}
              className="text-[11px] tracking-label uppercase text-white/50 transition-colors hover:text-gold-bright"
            >
              Sign Out
            </button>
          ) : (
            <Link
              to="/sign-in"
              className="text-[11px] tracking-label uppercase text-white/50 transition-colors hover:text-gold-bright"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
