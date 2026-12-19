import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { AppError, Profile } from '@/core';

/**
 * 'error': a saved session exists but could not be checked (e.g. no internet).
 * The session is kept, and the guards offer Try again / Log out.
 */
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

export interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  /** Error from the last sign-in attempt, shown on the login screen. */
  error: AppError | null;
  /** Which sign-in is running, for per-button loading states. */
  pending: 'google' | 'email' | null;
  isSigningOut: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setError: (error: AppError | null) => void;
  /** Check the saved session again (after a network error). */
  retry: () => Promise<void>;
  /** Replace the cached profile after a successful update. */
  setProfile: (profile: Profile) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
