import { MARKET_TICKER } from '@/data/estate';

export default function Ticker({ dark = true }: { dark?: boolean }) {
  const items = [...MARKET_TICKER, ...MARKET_TICKER];
  return (
    <div
      className={`overflow-hidden border-y border-line py-2 ${
        dark ? 'bg-[var(--navy)]' : 'bg-[var(--navy-2)]'
      }`}
      aria-label="Market ticker"
    >
      <div className="ticker-track flex w-max items-center gap-10 whitespace-nowrap">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-3 text-[11px] tracking-label uppercase text-white/60">
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-gold" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
