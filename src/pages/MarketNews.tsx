import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import Ticker from '@/components/storefront/Ticker';
import { MARKET_NEWS } from '@/data/estate';

export default function MarketNews() {
  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-4xl px-5 pb-24 pt-36 md:px-10">
        <p className="text-[10px] tracking-luxe uppercase text-gold">Market Insights</p>
        <h1 className="font-display mt-4 text-3xl md:text-4xl">News &amp; Market Insights</h1>
        <p className="mt-4 max-w-xl text-sm text-white/60">
          What\u2019s moving in US and Alaska real estate \u2014 prices, rates, and rental trends.
        </p>

        <div className="mt-12 space-y-0 border-t border-line">
          {MARKET_NEWS.map((n) => (
            <article key={n.id} className="border-b border-line py-8">
              <p className="text-[11px] tracking-label uppercase text-gold-bright">{n.tag} \u00b7 {n.date}</p>
              <h2 className="font-display mt-2 text-2xl">{n.title}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/65">{n.summary}</p>
            </article>
          ))}
        </div>
      </div>
      <Ticker />
      <Footer />
    </div>
  );
}
