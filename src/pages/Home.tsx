import { Link } from 'react-router';
import { ArrowRight, Compass, KeyRound, TrendingUp, Users } from 'lucide-react';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import Ticker from '@/components/storefront/Ticker';
import PropertyCard from '@/components/storefront/PropertyCard';
import { AGENTS } from '@/data/estate';
import { useEstate } from '@/store/EstateStore';

const HERO_IMG = 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=2000&auto=format&fit=crop';

function RotatingSeal() {
  return (
    <div className="relative h-32 w-32 md:h-40 md:w-40" aria-hidden>
      <svg viewBox="0 0 100 100" className="animate-rotate-slow h-full w-full">
        <defs>
          <path id="seal-circle" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
        </defs>
        <text fontSize="8.2" fill="#3fae9a" letterSpacing="2.5">
          <textPath href="#seal-circle">PROPERTY ATLAS · USA & ALASKA · OPEN TO ALL ·</textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <Compass className="h-8 w-8 text-cream" strokeWidth={1.2} />
      </div>
    </div>
  );
}

export default function Home() {
  const { listings, totalValue } = useEstate();
  const featured = listings.filter((l) => l.featured).slice(0, 4);
  const statesCovered = new Set(listings.map((l) => l.state)).size;

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />

      {/* Hero */}
      <section className="relative flex min-h-[100dvh] items-end overflow-hidden">
        <img src={HERO_IMG} alt="A home overlooking an Alaska inlet at dusk" className="kenburns absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[var(--navy)]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)] via-transparent to-[var(--ink)]/40" />

        <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 pb-24 pt-40 md:px-10">
          <p className="text-[11px] tracking-luxe uppercase text-cream">Homes Across the US &amp; Alaska</p>
          <h1 className="font-display mt-5 max-w-4xl text-4xl leading-[1.1] sm:text-5xl md:text-7xl md:leading-[1.05]">
            Find your next home,<br />
            <span className="text-gold-bright italic">coast to Alaska.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75">
            Buy, rent, or list a property yourself \u2014 no agent required. Free to sign up, free to list.
            Mortgage estimates and market insights built in.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link
              to="/listings"
              className="group inline-flex items-center gap-3 bg-gold px-8 py-3.5 text-[11px] tracking-label uppercase text-[var(--ink)] transition-colors duration-200 hover:bg-gold-bright"
            >
              Browse Listings
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/list-property"
              className="border border-white/30 px-8 py-3.5 text-[11px] tracking-label uppercase text-white/85 transition-colors duration-200 hover:border-gold hover:text-gold-bright"
            >
              List Your Property
            </Link>
          </div>
        </div>

        <div className="absolute right-8 top-24 hidden lg:block md:right-16">
          <RotatingSeal />
        </div>
      </section>

      <Ticker />

      {/* Stats band */}
      <section className="border-b border-line bg-[var(--navy)]">
        <div className="mx-auto grid max-w-[1500px] grid-cols-2 gap-y-10 px-5 py-14 md:grid-cols-4 md:px-10">
          {[
            { icon: KeyRound, k: 'Active Listings Value', v: `$${(totalValue / 1e6).toFixed(1)}M+` },
            { icon: Compass, k: 'States Covered', v: `${statesCovered}` },
            { icon: Users, k: 'Open Signup', v: 'List Free, No Agent' },
            { icon: TrendingUp, k: 'Tools Built In', v: 'Mortgage & Market News' },
          ].map(({ icon: Icon, k, v }) => (
            <div key={k} className="flex items-start gap-4">
              <Icon className="mt-1 h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} />
              <div>
                <p className="text-[10px] tracking-label uppercase text-white/45">{k}</p>
                <p className="font-display mt-1.5 text-2xl text-cream">{v}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 md:px-10">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] tracking-luxe uppercase text-gold">Featured</p>
            <h2 className="font-display mt-3 text-3xl md:text-4xl">Newly Listed This Week</h2>
          </div>
          <Link to="/listings" className="group hidden items-center gap-2 text-[11px] tracking-label uppercase text-white/60 hover:text-gold-bright md:flex">
            View all listings <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {featured.map((l) => <PropertyCard key={l.id} listing={l} />)}
        </div>
      </section>

      {/* Agents preview */}
      <section className="border-y border-line bg-[var(--navy)]">
        <div className="mx-auto max-w-[1500px] px-5 py-20 md:px-10">
          <p className="text-[10px] tracking-luxe uppercase text-gold">Local Agents</p>
          <h2 className="font-display mt-3 max-w-2xl text-3xl md:text-4xl">Prefer an Agent? We Have Local Experts Too</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {AGENTS.map((a) => (
              <Link key={a.id} to="/advisors" className="group">
                <div className="relative aspect-[3/4] overflow-hidden border border-line">
                  <img src={a.photo} alt={a.name} loading="lazy" className="h-full w-full object-cover grayscale transition-all duration-500 group-hover:grayscale-0 group-hover:scale-[1.03]" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--ink)] to-transparent p-4">
                    <p className="font-display text-lg text-white">{a.name}</p>
                    <p className="text-[10px] tracking-label uppercase text-gold-bright">{a.specialty}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=2000&auto=format&fit=crop"
          alt="A bright modern living room"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[var(--ink)]/72" />
        <div className="relative mx-auto max-w-[1500px] px-5 py-28 text-center md:px-10">
          <p className="text-[10px] tracking-luxe uppercase text-cream">No Listing Fees</p>
          <h2 className="font-display mx-auto mt-4 max-w-2xl text-3xl leading-tight md:text-5xl">
            Selling or renting out a place?<br />Put it in front of buyers today.
          </h2>
          <Link
            to="/list-property"
            className="mt-10 inline-block bg-gold px-10 py-4 text-[11px] tracking-label uppercase text-[var(--ink)] transition-colors hover:bg-gold-bright"
          >
            List Your Property Free
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
