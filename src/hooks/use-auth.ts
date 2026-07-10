import { startTransition, useCallback, useEffect, useState } from 'react';

import { sanitizeError } from '@/lib/errors';
import { getSupabase, isSupabaseReady } from '@/lib/supabase';
import { getSecure, removeSecure, setSecure } from '@/lib/secure-storage';

const SESSION_KEY = '@int_session';

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
};

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Restore session from secure storage on mount
  useEffect(() => {
    if (!isSupabaseReady) {
      startTransition(() => setLoading(false));
      return;
    }

    getSecure(SESSION_KEY).then((data) => {
      if (data) {
        try {
          const parsed = JSON.parse(data);
          setSession(parsed);
          setUser(parsed.user ?? null);
        } catch { /* ignore */ }
      }
      setLoading(false);
    });
  }, []);

  // Subscribe to Supabase auth state
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;

    const { data: listener } = sb.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(
        newSession?.user
          ? { id: newSession.user.id, email: newSession.user.email ?? '', displayName: newSession.user.user_metadata?.display_name ?? null }
          : null,
      );
      if (newSession) {
        setSecure(SESSION_KEY, JSON.stringify(newSession));
      } else {
        removeSecure(SESSION_KEY);
      }
    });

    return () => listener?.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const sb = getSupabase();
    if (!sb) return { error: 'Supabase not configured' };
    const { error } = await sb.auth.signInWithPassword({ email, password });
    return { error: error ? sanitizeError(error) : null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    const sb = getSupabase();
    if (!sb) return { error: 'Supabase not configured' };
    const { error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName ?? email.split('@')[0] } },
    });
    return { error: error ? sanitizeError(error) : null };
  }, []);

  const signOut = useCallback(async () => {
    const sb = getSupabase();
    if (sb) {
      await sb.auth.signOut();
    }
    setUser(null);
    setSession(null);
    await removeSecure(SESSION_KEY);
  }, []);

  return { user, session, loading, signIn, signUp, signOut };
}
