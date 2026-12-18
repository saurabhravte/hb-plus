/**
 * WEB Google sign-in. Metro picks this file on web; native uses auth.service.ts.
 * The tab leaves for Google and comes back to /auth/callback, where the
 * Supabase client exchanges the one-time PKCE code automatically.
 */
import { AUTH_CALLBACK_PATH, AppError } from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';

export const REDIRECT_URL = `${window.location.origin}/${AUTH_CALLBACK_PATH}`;

export type GoogleSignInResult = 'success' | 'cancelled' | 'redirecting';

export async function startGoogleSignIn(): Promise<GoogleSignInResult> {
  const queryParams: Record<string, string> = { prompt: 'select_account' };
  // `hd` only pre-filters Google's account picker. It is a hint, not security.
  if (env.allowedDomains.length === 1) queryParams.hd = env.allowedDomains[0]!;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: REDIRECT_URL, queryParams },
  });
  if (error) throw new AppError('AUTH_FAILED', { cause: error });
  return 'redirecting';
}

export { endSession, signInWithEmail } from './session';
