/**
 * Pure helpers for the dashboard: turning database rows into what the
 * screens show. No React, no Supabase, so everything here is unit-tested.
 */
import { AppError } from '../errors';
import type { AppRole, DailyCount, Profile, WorkspaceStats } from '../types';

/** % change from `previous` to `current`; null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

/** "Good morning" / "Good afternoon" / "Good evening", in the device's local time. */
export function greeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Scales values to whole dot rows for the dot charts: the largest value
 * fills `rows`, any non-zero value shows at least one dot, zero shows none.
 */
export function scaleToLevels(values: readonly number[], rows: number): number[] {
  const max = Math.max(0, ...values);
  if (max === 0) return values.map(() => 0);
  return values.map((value) => (value <= 0 ? 0 : Math.max(1, Math.round((value / max) * rows))));
}

/** The day with the most sign-ins (the latest one on a tie), or null if there were none. */
export function busiestDay(daily: readonly DailyCount[]): DailyCount | null {
  let best: DailyCount | null = null;
  for (const day of daily) {
    if (day.count > 0 && (!best || day.count >= best.count)) best = day;
  }
  return best;
}

/** Time left on the current access token. `expiresAt` is in seconds (as Supabase gives it). */
export function sessionTimeLeft(
  expiresAt: number | null | undefined,
  now: number = Date.now(),
): { minutes: number; expired: boolean } {
  if (!expiresAt) return { minutes: 0, expired: true };
  const minutes = Math.floor((expiresAt * 1000 - now) / 60000);
  return { minutes: Math.max(0, minutes), expired: minutes <= 0 };
}

/** The device's IANA time zone (e.g. "Asia/Kolkata"), so "today" means the user's today. */
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export type RoleFilter = 'all' | AppRole;

/** Users page: filter by role and by a search on name or email. Most recent sign-in first. */
export function filterMembers(
  members: readonly Profile[],
  query: string,
  role: RoleFilter = 'all',
): Profile[] {
  const q = query.trim().toLowerCase();
  return members
    .filter((m) => role === 'all' || m.role === role)
    .filter(
      (m) =>
        !q || m.email.toLowerCase().includes(q) || (m.full_name ?? '').toLowerCase().includes(q),
    )
    .sort((a, b) => (b.last_sign_in_at ?? '').localeCompare(a.last_sign_in_at ?? ''));
}

const toInt = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
};

/** Validates the JSON from `workspace_stats` once, at the edge. */
export function parseWorkspaceStats(raw: unknown): WorkspaceStats {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as { daily?: unknown }).daily)) {
    throw new AppError('UNKNOWN', { context: { op: 'parseWorkspaceStats' } });
  }
  const r = raw as Record<string, unknown> & { daily: unknown[] };
  return {
    members: toInt(r.members),
    admins: toInt(r.admins),
    newMembers7d: toInt(r.new_members_7d),
    activeToday: toInt(r.active_today),
    signInsToday: toInt(r.sign_ins_today),
    signIns7d: toInt(r.sign_ins_7d),
    signInsPrev7d: toInt(r.sign_ins_prev_7d),
    daily: r.daily
      .filter(
        (d): d is { date: string; count: unknown } =>
          typeof (d as { date?: unknown })?.date === 'string',
      )
      .map((d) => ({ date: d.date, count: toInt(d.count) })),
    timeZone: typeof r.timezone === 'string' ? r.timezone : 'UTC',
    generatedAt: typeof r.generated_at === 'string' ? r.generated_at : new Date().toISOString(),
  };
}
