import { Link } from 'react-router';
import { ArrowRight, Mail, Medal, Phone } from 'lucide-react';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import Ticker from '@/components/storefront/Ticker';
import { AGENTS } from '@/data/estate';

export default function Advisors() {
  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-[1500px] px-5 pb-24 pt-36 md:px-10">
        <p className="text-[10px] tracking-luxe uppercase text-gold">The House</p>
        <h1 className="font-display mt-4 max-w-3xl text-4xl leading-tight md:text-6xl">
          Four advisors.<br /><span className="text-gold-bright italic">686 closed mandates.</span>
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/65">
          Every engagement is led personally by a partner of the house. We do not delegate discretion,
          and we do not publish our clients’ names.
        </p>

        <div className="mt-16 space-y-0 border-t border-line">
          {AGENTS.map((a, i) => (
            <div key={a.id} className="grid gap-8 border-b border-line py-12 md:grid-cols-[240px_1fr_auto] md:items-center">
              <div className="relative aspect-[3/4] max-w-[240px] overflow-hidden border border-line">
                <img src={a.photo} alt={a.name} loading="lazy" className="h-full w-full object-cover grayscale transition-all duration-500 hover:grayscale-0" />
              </div>
              <div>
                <p className="text-[10px] tracking-label uppercase text-white/40">0{i + 1} — {a.role}</p>
                <h2 className="font-display mt-2 text-3xl">{a.name}</h2>
                <p className="mt-1 text-[11px] tracking-label uppercase text-gold-bright">{a.specialty}</p>
                <p className="mt-4 flex items-center gap-2 text-sm text-white/65">
                  <Medal className="h-4 w-4 text-gold" strokeWidth={1.5} /> {a.dealsClosed} mandates closed
                </p>
              </div>
              <div className="space-y-3 md:text-right">
                <a href={`mailto:${a.email}`} className="flex items-center gap-2 text-sm text-white/65 hover:text-gold-bright md:justify-end">
                  <Mail className="h-4 w-4 text-gold" strokeWidth={1.5} /> {a.email}
                </a>
                <a href={`tel:${a.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 text-sm text-white/65 hover:text-gold-bright md:justify-end">
                  <Phone className="h-4 w-4 text-gold" strokeWidth={1.5} /> {a.phone}
                </a>
                <Link
                  to="/listings"
                  className="group mt-4 inline-flex items-center gap-2 border border-gold/60 px-5 py-2.5 text-[11px] tracking-label uppercase text-gold-bright transition-colors hover:bg-gold hover:text-[var(--ink)]"
                >
                  Their Portfolio <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Ticker dark={false} />
      <Footer />
    </div>
  );
}
