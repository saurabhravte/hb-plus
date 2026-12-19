/**
 * Row types, mirroring the Supabase tables (see supabase/migrations).
 * Every value comes from the database: nothing here is sample data.
 */

export type AppRole = 'admin' | 'user';

/** How an account signs in: Google, or email + password (demo accounts only). */
export type SignInProvider = 'google' | 'email' | (string & {});

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  provider: SignInProvider;
  role: AppRole;
  is_demo: boolean;
  sign_in_count: number;
  created_at: string;
  last_sign_in_at: string | null;
}

/** One real sign-in, written by a database trigger. */
export interface SignInEvent {
  id: number;
  user_id: string;
  provider: SignInProvider;
  created_at: string;
  /** Present when an admin lists everyone's sign-ins. */
  profile?: Pick<Profile, 'full_name' | 'email' | 'avatar_url'> | null;
}

export interface DailyCount {
  /** YYYY-MM-DD in the time zone the stats were computed for. */
  date: string;
  count: number;
}

/** Team-wide numbers from the `workspace_stats` database function. */
export interface WorkspaceStats {
  members: number;
  admins: number;
  newMembers7d: number;
  activeToday: number;
  signInsToday: number;
  signIns7d: number;
  signInsPrev7d: number;
  daily: DailyCount[];
  timeZone: string;
  generatedAt: string;
}

export const PROFILE_COLUMNS =
  'id, email, full_name, avatar_url, provider, role, is_demo, sign_in_count, created_at, last_sign_in_at';
export const SIGN_IN_COLUMNS = 'id, user_id, provider, created_at';

export const ROLE_LABEL: Record<AppRole, string> = { admin: 'Admin', user: 'User' };

export function providerLabel(provider: SignInProvider | null | undefined): string {
  if (provider === 'google') return 'Google';
  if (provider === 'email') return 'Email';
  return provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : '—';
}

export const isAdmin = (profile: Pick<Profile, 'role'> | null | undefined): boolean =>
  profile?.role === 'admin';

/** Name to show: the saved name, else the part of the email before "@". */
export function displayName(
  profile: Pick<Profile, 'full_name' | 'email'> | null | undefined,
): string {
  const name = profile?.full_name?.trim();
  if (name) return name;
  return profile?.email.split('@')[0] ?? '';
}

/** "Jane Doe" -> "Jane"; falls back to the email's local part. */
export function firstName(
  profile: Pick<Profile, 'full_name' | 'email'> | null | undefined,
): string {
  const name = profile?.full_name?.trim();
  if (name) return name.split(/\s+/)[0]!;
  return profile?.email.split('@')[0] ?? 'there';
}

/** "Jane Doe" -> "JD", "jane@hbplus.fit" -> "JA" */
export function initials(nameOrEmail: string | null | undefined): string {
  const value = (nameOrEmail ?? '').trim();
  if (!value) return '?';
  const words = value.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0]![0]}${words[1]![0]}`.toUpperCase();
  return value.slice(0, 2).toUpperCase();
}

export const FULL_NAME_MIN = 2;
export const FULL_NAME_MAX = 80;

/** Same limits as the CHECK constraint on public.profiles.full_name. */
export function validateFullName(value: string): string | undefined {
  const name = value.trim();
  if (name.length < FULL_NAME_MIN) return 'Enter your name (at least 2 characters).';
  if (name.length > FULL_NAME_MAX) return `Keep it under ${FULL_NAME_MAX} characters.`;
  return undefined;
}
