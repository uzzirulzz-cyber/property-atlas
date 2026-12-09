import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Bath, BedDouble, Calculator, Check, Maximize, Phone, Ruler } from 'lucide-react';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import { AGENTS, fmtPrice } from '@/data/estate';
import { useEstate } from '@/store/EstateStore';
import type { Lead } from '@/types/estate';

function MortgagePanel({ price }: { price: number }) {
  const [down, setDown] = useState(40);
  const [years, setYears] = useState(25);
  const [rate, setRate] = useState(4.8);
  const monthly = useMemo(() => {
    const principal = price * (1 - down / 100);
    const r = rate / 100 / 12;
    const n = years * 12;
    return r > 0 ? (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : principal / n;
  }, [price, down, years, rate]);
  const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

  return (
    <div className="border border-line bg-[var(--navy)] p-6">
      <div className="flex items-center gap-2">
        <Calculator className="h-4 w-4 text-gold" strokeWidth={1.5} />
        <p className="text-[10px] tracking-label uppercase text-gold">Financing Estimate</p>
      </div>
      <div className="mt-5 space-y-5">
        {[
          { label: `Down Payment · ${down}%`, val: down, set: setDown, min: 10, max: 80, step: 5 },
          { label: `Term · ${years} yrs`, val: years, set: setYears, min: 5, max: 35, step: 5 },
          { label: `Rate · ${rate.toFixed(1)}%`, val: rate, set: setRate, min: 2, max: 9, step: 0.1 },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-[11px] uppercase tracking-wide text-white/55">{s.label}</p>
            <input
              type="range" min={s.min} max={s.max} step={s.step} value={s.val}
              onChange={(e) => s.set(Number(e.target.value))}
              className="mt-2 w-full accent-[#af915f]"
              aria-label={s.label}
            />
          </div>
        ))}
      </div>
      <div className="mt-6 border-t border-line pt-5">
        <p className="text-[10px] tracking-label uppercase text-white/45">Estimated Monthly</p>
        <p className="font-display mt-1 text-3xl text-cream">${fmt(monthly)}</p>
        <p className="mt-1 text-[11px] text-white/40">Borrowing ${fmt(price * (1 - down / 100))} · indicative only</p>
      </div>
    </div>
  );
}

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listings, addInquiry } = useEstate();
  const listing = listings.find((l) => l.id === id);
  const [imgIdx, setImgIdx] = useState(0);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

  if (!listing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--ink)]">
        <p className="font-display text-3xl">This listing is no longer available.</p>
        <Link to="/listings" className="mt-6 border border-gold px-6 py-2.5 text-[11px] tracking-label uppercase text-gold-bright hover:bg-gold hover:text-[var(--ink)]">
          Return to Listings
        </Link>
      </div>
    );
  }

  const agent = AGENTS.find((a) => a.id === listing.agentId) ?? AGENTS[0];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const lead: Omit<Lead, 'id' | 'status' | 'createdAt'> = {
      name: form.name, email: form.email, phone: form.phone,
      listingId: listing.id,
      message: form.message || `Inquiry about ${listing.title}.`,
    };
    addInquiry(lead);
    setSent(true);
  };

  const next = () => setImgIdx((i) => (i + 1) % listing.images.length);
  const prev = () => setImgIdx((i) => (i - 1 + listing.images.length) % listing.images.length);

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />

      {/* Gallery */}
      <section className="relative h-[70vh] min-h-[420px] overflow-hidden pt-16">
        <img key={imgIdx} src={listing.images[imgIdx]} alt={`${listing.title} view ${imgIdx + 1}`} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ink)] via-transparent to-transparent" />
        <button onClick={prev} aria-label="Previous image" className="absolute left-4 top-1/2 -translate-y-1/2 border border-white/30 bg-[var(--ink)]/50 p-3 backdrop-blur-sm transition-colors hover:border-gold hover:text-gold-bright">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button onClick={next} aria-label="Next image" className="absolute right-4 top-1/2 -translate-y-1/2 border border-white/30 bg-[var(--ink)]/50 p-3 backdrop-blur-sm transition-colors hover:border-gold hover:text-gold-bright">
          <ArrowRight className="h-5 w-5" />
        </button>
        <div className="absolute bottom-6 left-5 flex gap-2 md:left-10">
          {listing.images.map((_, i) => (
            <button
              key={i} onClick={() => setImgIdx(i)} aria-label={`Image ${i + 1}`}
              className={`h-1 transition-all duration-200 ${i === imgIdx ? 'w-10 bg-gold' : 'w-5 bg-white/40 hover:bg-white/70'}`}
            />
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-[1500px] px-5 py-14 md:px-10">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[11px] tracking-label uppercase text-white/50 hover:text-gold-bright">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_380px]">
          {/* Main column */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="font-display text-4xl md:text-5xl">{listing.title}</h1>
              <p className="font-display text-3xl text-gold-bright">{fmtPrice(listing.price)}</p>
            </div>
            <p className="mt-2 text-[12px] uppercase tracking-wide text-white/50">
              {listing.address} · {listing.city}, {listing.country}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
              {[
                { icon: BedDouble, k: 'Bedrooms', v: String(listing.beds) },
                { icon: Bath, k: 'Baths', v: String(listing.baths) },
                { icon: Ruler, k: 'Interior', v: `${listing.area.toLocaleString()} ft²` },
                { icon: Maximize, k: 'Plot', v: listing.plot ? `${listing.plot.toLocaleString()} ft²` : '—' },
              ].map(({ icon: Icon, k, v }) => (
                <div key={k} className="bg-[var(--navy)] p-4">
                  <Icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
                  <p className="mt-2 text-[10px] tracking-label uppercase text-white/45">{k}</p>
                  <p className="mt-0.5 text-sm text-cream">{v}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 grid gap-10 md:grid-cols-[1fr_280px]">
              <div>
                <p className="text-[10px] tracking-label uppercase text-gold">Listing Details</p>
                <p className="mt-3 text-[15px] leading-[1.8] text-white/75">{listing.description}</p>
              </div>
              <MortgagePanel price={listing.price} />
            </div>

            <div className="mt-10">
              <p className="text-[10px] tracking-label uppercase text-gold">Amenities</p>
              <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {listing.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2 text-sm text-white/70">
                    <Check className="h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={2} /> {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar: advisor + inquiry */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="border border-line bg-[var(--navy)] p-6">
              <div className="flex items-center gap-4">
                <img src={agent.photo} alt={agent.name} className="h-14 w-14 rounded-full border border-gold/50 object-cover" />
                <div>
                  <p className="font-display text-lg">{agent.name}</p>
                  <p className="text-[10px] tracking-label uppercase text-gold-bright">{agent.role}</p>
                </div>
              </div>
              <a href={`tel:${agent.phone.replace(/\s/g, '')}`} className="mt-4 flex items-center gap-2 text-sm text-white/70 hover:text-gold-bright">
                <Phone className="h-4 w-4 text-gold" strokeWidth={1.5} /> {agent.phone}
              </a>
            </div>

            <div className="border border-line bg-[var(--navy)] p-6">
              {sent ? (
                <div className="py-6 text-center">
                  <Check className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} />
                  <p className="font-display mt-4 text-xl">Request Received</p>
                  <p className="mt-2 text-sm text-white/55">
                    {agent.name.split(' ')[0]} will contact you within 24 hours to arrange your viewing.
                  </p>
                  <button
                    onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', message: '' }); }}
                    className="mt-6 text-[11px] tracking-label uppercase text-gold-bright underline-offset-4 hover:underline"
                  >
                    Send another request
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4">
                  <p className="text-[10px] tracking-label uppercase text-gold">Contact About This Listing</p>
                  {[
                    { k: 'name', label: 'Full Name', type: 'text', req: true },
                    { k: 'email', label: 'Email', type: 'email', req: true },
                    { k: 'phone', label: 'Phone', type: 'tel', req: true },
                  ].map((f) => (
                    <div key={f.k}>
                      <label htmlFor={`f-${f.k}`} className="text-[10px] tracking-label uppercase text-white/50">{f.label}</label>
                      <input
                        id={`f-${f.k}`} type={f.type} required={f.req}
                        value={form[f.k as 'name' | 'email' | 'phone']}
                        onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}
                        className="mt-1.5 w-full border border-line bg-[var(--ink)] px-3 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                      />
                    </div>
                  ))}
                  <div>
                    <label htmlFor="f-message" className="text-[10px] tracking-label uppercase text-white/50">Message · Optional</label>
                    <textarea
                      id="f-message" rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="mt-1.5 w-full resize-none border border-line bg-[var(--ink)] px-3 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                    />
                  </div>
                  <button type="submit" className="w-full bg-gold py-3 text-[11px] tracking-label uppercase text-[var(--ink)] transition-colors hover:bg-gold-bright">
                    Submit Request
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
}
