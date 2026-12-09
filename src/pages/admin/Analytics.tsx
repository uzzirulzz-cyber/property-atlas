import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, PolarAngleAxis,
  PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { fmtCompact } from '@/data/estate';
import { INQUIRIES_BY_MARKET, REVENUE_SERIES } from '@/data/estate';
import { useEstate } from '@/store/EstateStore';

const COLORS = ['#af915f', '#22d3ee', '#d4b57e', '#34d399', '#8b9bb4', '#fbbf24'];
const tooltipStyle = { background: '#0d141f', border: '1px solid rgba(175,145,95,0.3)', fontSize: 12 };

export default function Analytics() {
  const { listings } = useEstate();
  const byType = (['house', 'apartment', 'condo', 'townhouse', 'cabin', 'land'] as const).map((t) => ({
    name: t, count: listings.filter((l) => l.type === t).length, value: listings.filter((l) => l.type === t).reduce((s, l) => s + l.price, 0),
  })).filter((d) => d.count > 0);

  const priceBands = [
    { band: '$5–10M', count: listings.filter((l) => l.price >= 5e6 && l.price < 1e7).length },
    { band: '$10–15M', count: listings.filter((l) => l.price >= 1e7 && l.price < 1.5e7).length },
    { band: '$15–20M', count: listings.filter((l) => l.price >= 1.5e7 && l.price < 2e7).length },
    { band: '$20M+', count: listings.filter((l) => l.price >= 2e7).length },
  ];

  return (
    <div className="p-5 lg:p-8">
      <p className="text-[10px] tracking-label uppercase text-gold">Intelligence</p>
      <h1 className="font-display mt-1 text-3xl">Portfolio Analytics</h1>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="border border-line bg-[var(--navy)] p-5">
          <p className="text-[10px] tracking-label uppercase text-white/50">Listings by Typology</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={byType}>
                <PolarGrid stroke="rgba(175,145,95,0.2)" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#c9d4e3', fontSize: 11 }} />
                <PolarRadiusAxis tick={false} axisLine={false} />
                <Radar dataKey="count" stroke="#d4b57e" fill="#af915f" fillOpacity={0.45} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-line bg-[var(--navy)] p-5">
          <p className="text-[10px] tracking-label uppercase text-white/50">Value Distribution by Market</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={INQUIRIES_BY_MARKET} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} stroke="none">
                  {INQUIRIES_BY_MARKET.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#c9d4e3' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-line bg-[var(--navy)] p-5">
          <p className="text-[10px] tracking-label uppercase text-white/50">Residences per Price Band</p>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceBands} margin={{ top: 6, right: 6, bottom: 0, left: -26 }}>
                <CartesianGrid stroke="rgba(175,145,95,0.15)" vertical={false} />
                <XAxis dataKey="band" tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(175,145,95,0.08)' }} />
                <Bar dataKey="count" fill="#af915f" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-line bg-[var(--navy)] p-5">
          <p className="text-[10px] tracking-label uppercase text-white/50">Monthly Revenue vs. New Listings</p>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={REVENUE_SERIES} margin={{ top: 6, right: 6, bottom: 0, left: -26 }}>
                <CartesianGrid stroke="rgba(175,145,95,0.15)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#8b9bb4', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(175,145,95,0.08)' }} />
                <Bar dataKey="revenue" name="Revenue $M" fill="#22d3ee" radius={[2, 2, 0, 0]} />
                <Bar dataKey="listings" name="Listings" fill="#af915f" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="mt-6 text-[11px] text-white/35">
        Aggregate portfolio value: {fmtCompact(listings.reduce((s, l) => s + l.price, 0))} across {listings.length} residences.
      </p>
    </div>
  );
}
