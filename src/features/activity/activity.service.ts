import {
  SIGN_IN_COLUMNS,
  parseWorkspaceStats,
  reportError,
  type SignInEvent,
  type WorkspaceStats,
} from '@/core';
import { supabase } from '@/lib/supabase';

/**
 * Reads for the dashboard. Every number comes from the database:
 * sign-ins are written by a trigger when someone actually signs in.
 */

/** Team counts (no personal data), with days counted in `timeZone`. */
export async function fetchWorkspaceStats(timeZone: string, days = 14): Promise<WorkspaceStats> {
  const { data, error } = await supabase.rpc('workspace_stats', { p_tz: timeZone, p_days: days });
  if (error) throw reportError(error, { op: 'activity.stats' });
  return parseWorkspaceStats(data);
}

/**
 * Latest sign-ins. RLS decides what comes back: users get their own,
 * admins get everyone's (with the member's name and picture).
 */
export async function listRecentSignIns(limit = 8): Promise<SignInEvent[]> {
  const { data, error } = await supabase
    .from('sign_in_events')
    .select(`${SIGN_IN_COLUMNS}, profile:profiles(full_name, email, avatar_url)`)
    .order('created_at', { ascending: false })
    .limit(limit)
    .returns<SignInEvent[]>();
  if (error) throw reportError(error, { op: 'activity.recent' });
  return data ?? [];
}
