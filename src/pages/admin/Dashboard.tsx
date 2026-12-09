import { Link } from 'react-router';
import { ArrowUpRight, Eye, Home, Inbox, Landmark, TrendingUp, Zap } from 'lucide-react';
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { ACTIVITY, REVENUE_SERIES, TRAFFIC_SERIES, fmtCompact } from '@/data/estate';
import { useEstate } from '@/store/EstateStore';

const KIND_COLOR: Record<string, string> = {
  listing: '#22d3ee', lead: '#d4b57e', sale: '#34d399', system: '#8b9bb4',
};

function StatCard({ icon: Icon, label, value, delta }: { icon: React.ElementType; label: string; value: string; delta: string }) {
  return (
    <div className="border border-line bg-[var(--navy)] p-5">
      <div className="flex items-center justify-between">
        <Icon className="h-4 w-4 text-gold" strokeWidth={1.5} />
        <span className="flex items-center gap-1 text-[11px] text-emerald-400"><ArrowUpRight className="h-3 w-3" />{delta}</span>
      </div>
      <p className="mt-4 font-display text-2xl text-cream">{value}</p>
      <p className="mt-1 text-[10px] tracking-label uppercase text-white/45">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { listings, leads, totalValue, activeListings } = useEstate();
  const newLeads = leads.filter((l) => l.status === 'new').length;
  const totalViews = listings.reduce((s, l) => s + l.views, 0);
  const underOffer = listings.filter((l) => l.status === 'under-offer').length;

  return (
    <div className="p-5 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-label uppercase text-gold">Mission Control</p>
          <h1 className="font-display mt-1 text-3xl">Portfolio Overview</h1>
        </div>
        <Link to="/admin/listings" className="border border-gold/60 px-5 py-2.5 text-[11px] tracking-label uppercase text-gold-bright transition-colors hover:bg-gold hover:text-[var(--ink)]">
          Manage Listings
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={Landmark} label="Portfolio Value" value={fmtCompact(totalValue)} delta="+12.4%" />
        <StatCard icon={Home} label="Active Listings" value={String(activeListings)} delta="+3 this month" />
        <StatCard icon={Inbox} label="Open Inquiries" value={String(leads.filter((l) => l.status === 'new' || l.status === 'contacted').length)} delta={`${newLeads} new`} />
        <StatCard icon={Eye} label="Listing Views" value={`${(totalViews / 1000).toFixed(1)}K`} delta="+18.2%" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        {/* Center: charts */}
        <div className="space-y-6">
          <div className="border border-line bg-[var(--navy)] p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] tracking-label uppercase text-white/50">Commission Revenue · $M (6 mo)</p>
              <TrendingUp className="h-4 w-4 text-gold" strokeWidth={1.5} />
            </div>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={REVENUE_SERIES} margin={{ top: 6, right: 6, bottom: 0, left: -18 }}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#af915f" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#af915f" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#0d141f', border: '1px solid rgba(175,145,95,0.3)', fontSize: 12 }}
                    labelStyle={{ color: '#fce1b6' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#d4b57e" strokeWidth={2} fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="border border-line bg-[var(--navy)] p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] tracking-label uppercase text-white/50">Storefront Traffic · Daily Views</p>
              <Zap className="h-4 w-4 text-gold" strokeWidth={1.5} />
            </div>
            <div className="mt-4 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TRAFFIC_SERIES} margin={{ top: 6, right: 6, bottom: 0, left: -22 }}>
                  <defs>
                    <linearGradient id="traf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#0d141f', border: '1px solid rgba(175,145,95,0.3)', fontSize: 12 }} />
                  <Area type="monotone" dataKey="views" stroke="#22d3ee" strokeWidth={1.5} fill="url(#traf)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right panel: alerts + activity */}
        <div className="space-y-6">
          <div className="border border-line bg-[var(--navy)]">
            <p className="border-b border-line px-5 py-3 text-[10px] tracking-label uppercase text-white/50">Priority Alerts</p>
            <div className="divide-y divide-[rgba(175,145,95,0.15)]">
              <div className="border-l-2 border-amber-400 px-5 py-4">
                <p className="text-sm text-white/85">{underOffer} listings under offer — final terms due</p>
                <p className="mt-1 text-[11px] text-white/45">Escrow deadlines within 10 days</p>
              </div>
              <div className="border-l-2 border-emerald-400 px-5 py-4">
                <p className="text-sm text-white/85">Offer above ask · The Meridian Penthouse</p>
                <p className="mt-1 text-[11px] text-white/45">$28.4M (+4.7%) · family office</p>
              </div>
              <div className="border-l-2 border-cyan-300 px-5 py-4">
                <p className="text-sm text-white/85">{newLeads} new inquiries awaiting first response</p>
                <p className="mt-1 text-[11px] text-white/45">SLA: respond within 24h</p>
              </div>
            </div>
          </div>

          <div className="border border-line bg-[var(--navy)]">
            <p className="border-b border-line px-5 py-3 text-[10px] tracking-label uppercase text-white/50">Recent Activity</p>
            <ul className="divide-y divide-[rgba(175,145,95,0.15)]">
              {ACTIVITY.map((a) => (
                <li key={a.id} className="flex items-start gap-3 px-5 py-3.5">
                  <span className="pulse-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: KIND_COLOR[a.kind] }} />
                  <div className="min-w-0">
                    <p className="text-[13px] leading-snug text-white/80">{a.text}</p>
                    <p className="mt-0.5 text-[11px] text-white/40">{a.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
