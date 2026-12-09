import { Link, NavLink, Outlet } from 'react-router';
import { BarChart3, Inbox, LayoutDashboard, Lock, Mountain, Rows3, Store } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BRAND } from '@/config/brand';

const NAV = [
  { to: '/admin', label: 'Mission Control', icon: LayoutDashboard, end: true },
  { to: '/admin/listings', label: 'Listings', icon: Rows3 },
  { to: '/admin/leads', label: 'Inquiries', icon: Inbox },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function AdminLayout() {
  const { user, loading, configured, isAdmin } = useAuth();

  if (!loading && (!configured || !user || !isAdmin)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0a111b] px-5 text-center">
        <Lock className="h-8 w-8 text-gold" strokeWidth={1.5} />
        <p className="font-display text-2xl">Access restricted</p>
        <p className="max-w-md text-sm leading-relaxed text-white/55">
          {!configured
            ? 'Supabase is not connected yet, so the admin suite is unavailable. Add your project URL and anon key to .env — see README.md.'
            : !user
              ? 'Sign in with an administrator account to open the admin suite.'
              : 'This account does not have admin rights. An existing admin can grant them — see HANDOFF.md "Making someone an admin".'}
        </p>
        <div className="mt-2 flex gap-4">
          {!user && configured ? (
            <Link to="/sign-in" className="border border-gold/60 px-5 py-2.5 text-[11px] tracking-label uppercase text-gold-bright hover:bg-gold hover:text-[var(--ink)]">Sign In</Link>
          ) : null}
          <Link to="/" className="border border-line px-5 py-2.5 text-[11px] tracking-label uppercase text-white/70 hover:border-white/40">Back to Storefront</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#0a111b]">
      {/* Left rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r border-line bg-[var(--navy)] md:flex">
        <Link to="/admin" className="flex items-center gap-3 border-b border-line px-6 py-5">
          <Mountain className="h-5 w-5 text-gold" strokeWidth={1.5} />
          <div>
            <p className="font-display text-sm tracking-[0.18em] uppercase">{BRAND.name}</p>
            <p className="text-[9px] tracking-label uppercase text-white/40">Admin Suite</p>
          </div>
        </Link>
        <nav className="flex-1 space-y-1 p-4">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to} to={to} end={end as never}
              className={({ isActive }) =>
                `flex items-center gap-3 border-l-2 px-4 py-2.5 text-[12px] tracking-wide transition-colors duration-150 ${
                  isActive
                    ? 'border-gold bg-gold/10 text-gold-bright'
                    : 'border-transparent text-white/55 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" strokeWidth={1.5} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-line p-4">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 text-[12px] tracking-wide text-white/55 transition-colors hover:text-gold-bright"
          >
            <Store className="h-4 w-4" strokeWidth={1.5} /> View Storefront
          </Link>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col md:pl-[240px]">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-[#0a111b]/95 px-5 backdrop-blur-sm">
          <div className="flex items-center gap-3 md:hidden">
            <Mountain className="h-5 w-5 text-gold" strokeWidth={1.5} />
            <span className="font-display text-sm tracking-[0.18em] uppercase">{BRAND.name} Admin</span>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <span className="pulse-dot h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-[10px] tracking-label uppercase text-white/50">Live · Portfolio Synced</span>
          </div>
          <nav className="flex gap-4 md:hidden">
            {NAV.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end as never} className={({ isActive }) => `text-[10px] tracking-label uppercase ${isActive ? 'text-gold-bright' : 'text-white/50'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <span className="text-[11px] text-white/40">
              {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
            <span className="h-8 w-8 rounded-full border border-gold/50 bg-[var(--navy-2)] text-center font-display text-sm leading-8 text-gold-bright">IM</span>
          </div>
        </header>

        <main className="min-w-0 flex-1">
          {loading ? (
            <div className="flex min-h-[60vh] items-center justify-center text-sm text-white/50">Loading…</div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
