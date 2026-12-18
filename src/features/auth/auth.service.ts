/**
 * NATIVE (iOS/Android) Google sign-in. The web version is auth.service.web.ts.
 */
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import {
  AUTH_CALLBACK_PATH,
  AppError,
  oauthRedirectError,
  readOAuthRedirect,
  reportError,
} from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

/**
 * Where Google/Supabase send the user back to:
 *   development or store build -> hbplus://auth/callback   (scheme in app.json)
 *   Expo Go                    -> exp://<lan-ip>:8081/--/auth/callback
 * Each must be listed in Supabase -> Authentication -> URL Configuration.
 */
export const REDIRECT_URL = Linking.createURL(AUTH_CALLBACK_PATH);

export type GoogleSignInResult = 'success' | 'cancelled' | 'redirecting';

/**
 * Native OAuth with PKCE:
 *  1. Ask Supabase for the Google URL (without opening it).
 *  2. Open it in a secure system browser sheet (ASWebAuthenticationSession / Custom Tabs).
 *  3. The sheet closes on the deep link; read `code` or `error` from it.
 *  4. Exchange the code (plus the verifier stored on this device) for a session.
 * Throws AppError; resolves to 'cancelled' if the user closes the sheet.
 */
export async function startGoogleSignIn(): Promise<GoogleSignInResult> {
  const queryParams: Record<string, string> = { prompt: 'select_account' };
  // `hd` only pre-filters Google's account picker. It is a hint, not security.
  if (env.allowedDomains.length === 1) queryParams.hd = env.allowedDomains[0]!;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: REDIRECT_URL, skipBrowserRedirect: true, queryParams },
  });
  if (error || !data.url)
    throw reportError(error ?? new AppError('AUTH_FAILED'), { op: 'auth.start' });

  const result = await WebBrowser.openAuthSessionAsync(data.url, REDIRECT_URL);
  if (result.type !== 'success') return 'cancelled';

  const params = readOAuthRedirect(result.url);
  const redirectError = oauthRedirectError(params.error, params.errorDescription);
  if (redirectError) throw redirectError; // e.g. the database hook rejected a gmail.com account
  if (!params.code) throw new AppError('AUTH_FAILED');

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(params.code);
  if (exchangeError) throw reportError(exchangeError, { op: 'auth.exchange' });
  return 'success';
}

export { endSession, signInWithEmail } from './session';
