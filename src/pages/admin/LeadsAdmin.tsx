import { useState } from 'react';
import { Link } from 'react-router';
import { Mail, Phone } from 'lucide-react';
import { fmtCompact } from '@/data/estate';
import { useEstate } from '@/store/EstateStore';
import type { Lead } from '@/types/estate';

const STAGES: { id: Lead['status']; label: string; dot: string }[] = [
  { id: 'new', label: 'New', dot: '#22d3ee' },
  { id: 'contacted', label: 'Contacted', dot: '#d4b57e' },
  { id: 'viewing', label: 'Viewing', dot: '#fbbf24' },
  { id: 'offer', label: 'Offer', dot: '#34d399' },
  { id: 'closed', label: 'Closed', dot: '#8b9bb4' },
];

export default function LeadsAdmin() {
  const { leads, listings, setLeadStatus } = useEstate();
  const [selected, setSelected] = useState<Lead | null>(leads[0] ?? null);

  const listingOf = (id: string | null) => listings.find((l) => l.id === id);

  return (
    <div className="p-5 lg:p-8">
      <p className="text-[10px] tracking-label uppercase text-gold">Pipeline</p>
      <h1 className="font-display mt-1 text-3xl">Inquiries & Private Clients</h1>

      <div className="mt-8 grid gap-6 xl:grid-cols-[300px_1fr]">
        {/* Stage columns */}
        <div className="space-y-3">
          {STAGES.map((s) => {
            const count = leads.filter((l) => l.status === s.id).length;
            return (
              <button
                key={s.id}
                onClick={() => setSelected(leads.find((l) => l.status === s.id) ?? null)}
                className="flex w-full items-center justify-between border border-line bg-[var(--navy)] px-4 py-3 text-left transition-colors hover:border-gold/60"
              >
                <span className="flex items-center gap-3">
                  <span className="pulse-dot h-2 w-2 rounded-full" style={{ background: s.dot }} />
                  <span className="text-[12px] tracking-label uppercase text-white/75">{s.label}</span>
                </span>
                <span className="font-display text-lg text-cream">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Lead cards */}
        <div>
          <div className="grid gap-4 md:grid-cols-2">
            {leads.map((lead) => {
              const l = listingOf(lead.listingId);
              return (
                <button
                  key={lead.id}
                  onClick={() => setSelected(lead)}
                  className={`border p-5 text-left transition-colors duration-150 ${
                    selected?.id === lead.id ? 'border-gold bg-[var(--navy)]' : 'border-line bg-[#0d141f] hover:border-gold/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg text-white">{lead.name}</p>
                      <p className="mt-0.5 text-[11px] tracking-label uppercase text-gold-bright">
                        {l ? `Re: ${l.title} · ${fmtCompact(l.price)}` : 'General enquiry'}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] text-white/35">{lead.createdAt}</span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-white/60">{lead.message}</p>
                </button>
              );
            })}
          </div>

          {/* Detail panel */}
          {selected && (
            <div className="mt-6 border border-gold/40 bg-[var(--navy)] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-display text-2xl">{selected.name}</p>
                  <div className="mt-2 space-y-1 text-sm text-white/60">
                    <a href={`mailto:${selected.email}`} className="flex items-center gap-2 hover:text-gold-bright"><Mail className="h-3.5 w-3.5 text-gold" />{selected.email}</a>
                    <a href={`tel:${selected.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-gold-bright"><Phone className="h-3.5 w-3.5 text-gold" />{selected.phone}</a>
                  </div>
                </div>
                <div>
                  <label htmlFor="stage-select" className="text-[10px] tracking-label uppercase text-white/50">Stage</label>
                  <select
                    id="stage-select"
                    value={selected.status}
                    onChange={(e) => {
                      setLeadStatus(selected.id, e.target.value as Lead['status']);
                      setSelected({ ...selected, status: e.target.value as Lead['status'] });
                    }}
                    className="mt-1.5 block border border-line bg-[var(--ink)] px-3 py-2 text-sm text-white focus:border-gold focus:outline-none"
                  >
                    {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-5 border-t border-line pt-5">
                <p className="text-[10px] tracking-label uppercase text-white/50">Message</p>
                <p className="mt-2 text-[14px] leading-relaxed text-white/75">{selected.message}</p>
              </div>
              {listingOf(selected.listingId) && (
                <Link to={`/listing/${selected.listingId}`} className="mt-5 inline-block text-[11px] tracking-label uppercase text-gold-bright underline-offset-4 hover:underline">
                  View referenced residence →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
