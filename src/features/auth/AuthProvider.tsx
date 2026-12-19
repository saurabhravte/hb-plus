import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AppError, isAllowedEmail, toAppError, type Profile } from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';
import { fetchMyProfile, subscribeToProfile } from '@/features/profile/profile.service';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';
import { endSession, signInWithEmail as emailSignIn, startGoogleSignIn } from './auth.service';

interface AuthState {
  status: AuthStatus;
  session: Session | null;
  profile: Profile | null;
}

const SIGNED_OUT: AuthState = { status: 'unauthenticated', session: null, profile: null };

/**
 * Single source of truth for auth state, on every platform. Each session
 * Supabase reports passes three checks before the app treats the user as
 * signed in:
 *   1. the email domain is allowed (core rule),
 *   2. the profile row is readable (RLS re-checks the domain on the server),
 *   3. otherwise the session is ended immediately and an AppError is shown.
 * While signed in, the user's own profile is kept live via Realtime (e.g. an
 * admin promoting them shows the Users section without a reload).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    status: 'loading',
    session: null,
    profile: null,
  });
  const [error, setError] = useState<AppError | null>(null);
  const [pending, setPending] = useState<AuthContextValue['pending']>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const runId = useRef(0);

  const rejectSession = useCallback(async (reason: AppError) => {
    setError(reason);
    setState(SIGNED_OUT);
    await endSession().catch(() => undefined); // local state is already cleared
  }, []);

  const handleSession = useCallback(
    async (session: Session | null) => {
      const run = ++runId.current;
      if (!session) {
        setState(SIGNED_OUT);
        return;
      }

      // Same user, new tokens (refresh or duplicate event): keep the profile.
      const current = stateRef.current;
      if (current.status === 'authenticated' && current.profile?.id === session.user.id) {
        setState({ ...current, session });
        return;
      }

      if (!isAllowedEmail(session.user.email, env.allowedDomains)) {
        await rejectSession(new AppError('AUTH_DOMAIN_RESTRICTED'));
        return;
      }

      setState((prev) => ({ ...prev, status: 'loading' }));
      try {
        const profile = await fetchMyProfile(session.user.id);
        if (run !== runId.current) return; // a newer event took over
        if (!profile) {
          await rejectSession(new AppError('AUTH_DOMAIN_RESTRICTED'));
          return;
        }
        setState({ status: 'authenticated', session, profile });
      } catch (err) {
        if (run !== runId.current) return;
        await rejectSession(toAppError(err));
      }
    },
    [rejectSession],
  );

  useEffect(() => {
    let active = true;
    // INITIAL_SESSION (restored from storage, or after the web OAuth code
    // exchange), then SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED as they happen.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: calling Supabase inside this callback can deadlock the client.
      setTimeout(() => {
        if (active) void handleSession(session);
      }, 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [handleSession]);

  // Live updates to the signed-in user's own profile (role, name, sign-in count).
  const profileId = state.status === 'authenticated' ? state.profile?.id : undefined;
  useEffect(() => {
    if (!profileId) return;
    return subscribeToProfile(profileId, (profile) =>
      setState((prev) => (prev.status === 'authenticated' ? { ...prev, profile } : prev)),
    );
  }, [profileId]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    setPending('google');
    try {
      const result = await startGoogleSignIn();
      if (result === 'redirecting') return; // web: the page is leaving for Google
    } catch (err) {
      setError(toAppError(err));
    }
    setPending(null);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setError(null);
    setPending('email');
    try {
      await emailSignIn(email, password); // onAuthStateChange takes it from here
    } catch (err) {
      setError(toAppError(err));
    } finally {
      setPending(null);
    }
  }, []);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await endSession();
    } catch {
      // Even if the network call fails, local state is cleared below.
    } finally {
      setState(SIGNED_OUT);
      setIsSigningOut(false);
    }
  }, []);

  const setProfile = useCallback((profile: Profile) => {
    setState((prev) => (prev.status === 'authenticated' ? { ...prev, profile } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      session: state.session,
      user: state.session?.user ?? null,
      profile: state.profile,
      error,
      pending,
      isSigningOut,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      setError,
      setProfile,
    }),
    [state, error, pending, isSigningOut, signInWithGoogle, signInWithEmail, signOut, setProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
