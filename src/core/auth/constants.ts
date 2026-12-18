/**
 * Domains allowed by default. The real gate is the Supabase `allowed_domains`
 * table (checked by the before-user-created hook and by RLS); apps may override
 * this list from env so the UI check matches the backend.
 */
export const DEFAULT_ALLOWED_DOMAINS = ['hbplus.fit'] as const;

/** OAuth redirect path, the same on web (/auth/callback) and mobile (hbplus://auth/callback). */
export const AUTH_CALLBACK_PATH = 'auth/callback';
