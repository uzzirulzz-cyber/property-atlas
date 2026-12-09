import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Navbar from '@/components/storefront/Navbar';
import Footer from '@/components/storefront/Footer';
import { useAuth } from '@/context/AuthContext';

export default function SignIn() {
  const { signIn, configured } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await signIn(email, password);
    setBusy(false);
    if (err) setError(err);
    else navigate('/my-listings');
  };

  return (
    <div className="min-h-screen bg-[var(--ink)]">
      <Navbar />
      <div className="mx-auto max-w-md px-5 pb-24 pt-36 md:px-10">
        <p className="text-[10px] tracking-luxe uppercase text-gold">Welcome Back</p>
        <h1 className="font-display mt-4 text-3xl md:text-4xl">Sign in</h1>

        {!configured && (
          <p className="mt-6 border border-line bg-navy/40 p-4 text-sm text-white/60">
            Supabase isn\u2019t connected yet, so sign-in is disabled in this preview. See README.md \u2014
            "Connecting Supabase" \u2014 to enable real accounts.
          </p>
        )}

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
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
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-line bg-transparent px-4 py-3 text-sm outline-none focus:border-gold"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit" disabled={busy || !configured}
            className="w-full border border-gold/60 py-3 text-[11px] tracking-label uppercase text-gold-bright transition-colors hover:bg-gold hover:text-[var(--ink)] disabled:opacity-40"
          >
            {busy ? 'Signing in\u2026' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-sm text-white/50">
          Don\u2019t have an account?{' '}
          <Link to="/sign-up" className="text-gold-bright hover:underline">Create one</Link>
        </p>
      </div>
      <Footer />
    </div>
  );
}
