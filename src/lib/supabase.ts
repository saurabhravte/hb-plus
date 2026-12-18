import { AppState, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import { env } from '@/config/env';
import { storage } from './storage';

const isWeb = Platform.OS === 'web';

/**
 * The URL the web page was opened with, captured before the Supabase client
 * initialises, so the OAuth callback can read errors such as the
 * domain-restriction message returned by the database hook.
 */
export const INITIAL_URL: string | null = isWeb ? window.location.href : null;

/**
 * One Supabase client for every platform.
 * - storage: Keychain/Keystore on iOS/Android, localStorage on web (lib/storage*.ts).
 * - flowType 'pkce': the browser returns a one-time code; tokens never travel in the URL.
 * - detectSessionInUrl: web exchanges the code automatically on /auth/callback;
 *   native exchanges it itself after the browser sheet closes.
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: {
    storage,
    storageKey: 'hbplus-auth',
    flowType: 'pkce',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: isWeb,
  },
});

/**
 * On iOS/Android, refresh tokens only while the app is in the foreground
 * (Supabase's recommendation): timers are unreliable in the background.
 */
if (!isWeb) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
