import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Redirect } from 'expo-router';
import { oauthRedirectError, readOAuthRedirect } from '@/core';
import { FullScreenLoader } from '@/components/feedback/FullScreenLoader';
import { INITIAL_URL } from '@/lib/supabase';
import { useAuth } from '../useAuth';

/**
 * Google returns here.
 * - Web: ?code=… is exchanged by the Supabase client; ?error=… (for example
 *   the database hook rejecting a gmail.com account) is shown on /login.
 * - iOS/Android: the deep link also opens this route; the auth service has
 *   already read the URL from the browser sheet, so this screen only waits.
 */
export function AuthCallbackScreen() {
  const { status, pending, setError } = useAuth();

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    for (const url of [window.location.href, INITIAL_URL]) {
      if (!url) continue;
      const { error, errorDescription } = readOAuthRedirect(url);
      const appError = oauthRedirectError(error, errorDescription);
      if (appError) {
        setError(appError);
        return;
      }
    }
  }, [setError]);

  if (status === 'loading' || pending === 'google')
    return <FullScreenLoader label="Verifying your account…" />;
  return <Redirect href={status === 'authenticated' ? '/dashboard' : '/login'} />;
}
