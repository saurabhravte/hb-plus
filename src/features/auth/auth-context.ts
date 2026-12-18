import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { AppError, Profile } from '@/core';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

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
  /** Replace the cached profile after a successful update. */
  setProfile: (profile: Profile) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
