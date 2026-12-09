import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  configured: boolean;
  isAdmin: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<string | null>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Admin rights come from profiles.is_admin (see supabase/schema.sql and
  // HANDOFF.md "Making someone an admin"), never from client-editable claims.
  useEffect(() => {
    const uid = session?.user?.id;
    if (!supabase || !uid) { setIsAdmin(false); return; }
    supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', uid)
      .maybeSingle()
      .then(({ data, error }) => { if (!error) setIsAdmin(Boolean(data?.is_admin)); });
  }, [session?.user?.id]);

  const signUp: AuthState['signUp'] = async (email, password, fullName) => {
    if (!supabase) return 'Supabase is not connected yet. Add your project URL and anon key to .env — see README.md.';
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName } },
    });
    return error ? error.message : null;
  };

  const signIn: AuthState['signIn'] = async (email, password) => {
    if (!supabase) return 'Supabase is not connected yet. Add your project URL and anon key to .env — see README.md.';
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? error.message : null;
  };

  const signOut = async () => { if (supabase) await supabase.auth.signOut(); };

  return (
    <AuthContext.Provider value={{
      user: session?.user ?? null,
      session,
      loading,
      configured: isSupabaseConfigured,
      isAdmin,
      signUp, signIn, signOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
