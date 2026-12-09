import { useState } from 'react';
import { Link } from 'react-router';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import { useAuth } from '@/context/AuthContext';

export default function SignUp() {
  const { signUp, configured } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await signUp(email, password, fullName);
    setBusy(false);
    if (err) setError(err);
    else setDone(true);
  };

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-md px-5 pb-24 pt-36 md:px-10">
        <p className="text-[10px] tracking-luxe uppercase text-gold">Open to Everyone</p>
        <h1 className="font-display mt-4 text-3xl md:text-4xl">Create your account</h1>
        <p className="mt-4 text-sm text-white/60">
          Free to join. Once you\u2019re signed up you can list a property to rent or sell, and manage it
          from your dashboard.
        </p>

        {!configured && (
          <p className="mt-6 border border-line bg-navy/40 p-4 text-sm text-white/60">
            Supabase isn\u2019t connected yet, so sign-up is disabled in this preview. See README.md \u2014
            "Connecting Supabase" \u2014 to enable real accounts.
          </p>
        )}

        {done ? (
          <div className="mt-8 border border-gold/40 bg-navy/40 p-5 text-sm text-white/80">
            Check your email to confirm your account, then{' '}
            <Link to="/sign-in" className="text-gold-bright hover:underline">sign in</Link>.
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="text-[11px] tracking-label uppercase text-white/50">Full name</label>
              <input
                required value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="mt-2 w-full border border-line bg-transparent px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="text-[11px] tracking-label uppercase text-white/50">Email</label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full border border-line bg-transparent px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="text-[11px] tracking-label uppercase text-white/50">Password</label>
              <input
                type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border border-line bg-transparent px-4 py-3 text-sm outline-none focus:border-gold"
              />
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button
              type="submit" disabled={busy || !configured}
              className="w-full border border-gold/60 py-3 text-[11px] tracking-label uppercase text-gold-bright transition-colors hover:bg-gold hover:text-[var(--ink)] disabled:opacity-40"
            >
              {busy ? 'Creating account\u2026' : 'Sign Up'}
            </button>
          </form>
        )}

        <p className="mt-6 text-sm text-white/50">
          Already have an account?{' '}
          <Link to="/sign-in" className="text-gold-bright hover:underline">Sign in</Link>
        </p>
      </div>
      <Footer />
    </div>
  );
}
