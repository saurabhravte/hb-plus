import { DEFAULT_ALLOWED_DOMAINS } from './constants';

/** Lower-cases and trims an email. Returns '' for nullish input. */
export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}

/**
 * Returns the domain part of an email, or null when the email is malformed.
 * Exactly one "@" with text on both sides is required.
 */
export function getEmailDomain(email: string | null | undefined): string | null {
  const normalized = normalizeEmail(email);
  const parts = normalized.split('@');
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  if (!local || !domain) return null;
  return domain;
}

/**
 * Parses a comma-separated env value ("hbplus.fit, example.com") into a clean list.
 * Falls back to the default list when the value is empty.
 */
export function parseAllowedDomains(raw: string | null | undefined): string[] {
  const list = (raw ?? '')
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
  return list.length > 0 ? list : [...DEFAULT_ALLOWED_DOMAINS];
}

/**
 * True only when the email's domain matches an allowed domain exactly.
 *
 * Exact matching matters: `endsWith('hbplus.fit')` would also accept
 * `user@evilhbplus.fit`, and subdomains such as `user@mail.hbplus.fit`
 * are rejected unless listed explicitly.
 *
 * This is a UX check. The server enforces the same rule (see supabase/migrations).
 */
export function isAllowedEmail(
  email: string | null | undefined,
  allowedDomains: readonly string[] = DEFAULT_ALLOWED_DOMAINS,
): boolean {
  const domain = getEmailDomain(email);
  if (!domain) return false;
  return allowedDomains.some((allowed) => allowed.toLowerCase() === domain);
}
