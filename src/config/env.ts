import { AppError, parseAllowedDomains } from '@/core';

/**
 * Expo inlines EXPO_PUBLIC_* variables at build time, so each one is read
 * with its full literal name (no dynamic process.env[name]).
 *
 * A missing value does not crash the bundle: `configError` is set and the
 * root layout shows a clear "App not configured" screen instead.
 */
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

const missing = [
  !supabaseUrl && 'EXPO_PUBLIC_SUPABASE_URL',
  !supabaseKey && 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
].filter(Boolean);

export const configError: AppError | null =
  missing.length > 0
    ? new AppError('CONFIG', {
        message: `Missing ${missing.join(' and ')}. Copy .env.example to .env and fill it in.`,
      })
    : null;

export const env = {
  // A syntactically valid placeholder keeps the client constructible; nothing is called while configError is set.
  supabaseUrl: supabaseUrl || 'https://not-configured.invalid',
  supabaseKey: supabaseKey || 'not-configured',
  allowedDomains: parseAllowedDomains(process.env.EXPO_PUBLIC_ALLOWED_DOMAINS),
} as const;
