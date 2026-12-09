import { useMemo, useState } from 'react';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import { fmtPrice } from '@/data/estate';

export default function MortgageCalculator() {
  const [price, setPrice] = useState(450000);
  const [down, setDown] = useState(90000);
  const [rate, setRate] = useState(6.4);
  const [years, setYears] = useState(30);
  const [taxRate, setTaxRate] = useState(1.1); // annual property tax, % of price
  const [insurance, setInsurance] = useState(120); // monthly, $

  const result = useMemo(() => {
    const principal = Math.max(price - down, 0);
    const monthlyRate = rate / 100 / 12;
    const n = years * 12;
    const principalAndInterest = monthlyRate === 0
      ? principal / n
      : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
    const monthlyTax = (price * (taxRate / 100)) / 12;
    const total = principalAndInterest + monthlyTax + insurance;
    const downPct = price > 0 ? (down / price) * 100 : 0;
    return { principal, principalAndInterest, monthlyTax, total, downPct };
  }, [price, down, rate, years, taxRate, insurance]);

  const row = 'grid grid-cols-[1fr_auto] items-center gap-4';
  const label = 'text-[11px] tracking-label uppercase text-white/50';
  const input = 'w-32 border border-line bg-transparent px-3 py-2 text-right text-sm outline-none focus:border-gold';

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-4xl px-5 pb-24 pt-36 md:px-10">
        <p className="text-[10px] tracking-luxe uppercase text-gold">Buyer Tools</p>
        <h1 className="font-display mt-4 text-3xl md:text-4xl">Mortgage Calculator</h1>
        <p className="mt-4 max-w-xl text-sm text-white/60">
          Estimate a monthly payment including principal, interest, property tax and insurance. This is an
          estimate, not a loan offer \u2014 actual terms depend on your lender and credit profile.
        </p>

        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <div className="space-y-5">
            <div className={row}>
              <label className={label}>Home price</label>
              <input type="number" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} className={input} />
            </div>
            <div className={row}>
              <label className={label}>Down payment ({result.downPct.toFixed(0)}%)</label>
              <input type="number" value={down} onChange={(e) => setDown(Number(e.target.value) || 0)} className={input} />
            </div>
            <div className={row}>
              <label className={label}>Interest rate (%)</label>
              <input type="number" step="0.01" value={rate} onChange={(e) => setRate(Number(e.target.value) || 0)} className={input} />
            </div>
            <div className={row}>
              <label className={label}>Loan term (years)</label>
              <select value={years} onChange={(e) => setYears(Number(e.target.value))} className={input + ' text-left'}>
                <option value={15}>15</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
              </select>
            </div>
            <div className={row}>
              <label className={label}>Property tax (% / yr)</label>
              <input type="number" step="0.01" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value) || 0)} className={input} />
            </div>
            <div className={row}>
              <label className={label}>Home insurance ($ / mo)</label>
              <input type="number" value={insurance} onChange={(e) => setInsurance(Number(e.target.value) || 0)} className={input} />
            </div>
          </div>

          <div className="border border-line bg-navy/40 p-8">
            <p className="text-[11px] tracking-label uppercase text-white/50">Estimated monthly payment</p>
            <p className="font-display mt-2 text-5xl text-gold-bright">{fmtPrice(Math.round(result.total))}</p>
            <div className="mt-8 space-y-3 text-sm text-white/70">
              <div className="flex justify-between"><span>Principal &amp; interest</span><span>{fmtPrice(Math.round(result.principalAndInterest))}</span></div>
              <div className="flex justify-between"><span>Property tax</span><span>{fmtPrice(Math.round(result.monthlyTax))}</span></div>
              <div className="flex justify-between"><span>Home insurance</span><span>{fmtPrice(insurance)}</span></div>
              <div className="mt-3 flex justify-between border-t border-line pt-3 text-white">
                <span>Loan amount</span><span>{fmtPrice(result.principal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
