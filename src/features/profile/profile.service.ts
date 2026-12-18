import { PROFILE_COLUMNS, reportError, type AppRole, type Profile } from '@/core';
import { subscribeToTables } from '@/lib/realtime';
import { supabase } from '@/lib/supabase';

/**
 * All profile reads/writes in one place. Failures become AppErrors here,
 * so screens never see raw Supabase errors.
 */

/** Own profile, or null when RLS hides it (e.g. the email domain is not allowed). */
export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle<Profile>();
  if (error) throw reportError(error, { op: 'profile.fetchMine' });
  return data;
}

/** Admins get every row; RLS gives other users only their own. */
export async function listProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .order('created_at', { ascending: true })
    .returns<Profile[]>();
  if (error) throw reportError(error, { op: 'profile.list' });
  return data ?? [];
}

/** Only full_name and department_id are updatable (column-level GRANT). */
export async function updateMyProfile(
  userId: string,
  changes: { full_name: string; department_id: number | null },
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(changes)
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single<Profile>();
  if (error) throw reportError(error, { op: 'profile.update' });
  return data;
}

/** Admin only: the database function checks the caller's role. */
export async function setUserRole(userId: string, role: AppRole): Promise<Profile> {
  const { data, error } = await supabase
    .rpc('set_user_role', { target_user: userId, new_role: role })
    .single<Profile>();
  if (error) throw reportError(error, { op: 'profile.setRole' });
  return data;
}

/** Live updates to one profile (the signed-in user's own row). */
export function subscribeToProfile(
  userId: string,
  onUpdate: (profile: Profile) => void,
): () => void {
  return subscribeToTables({
    channel: `profile-${userId}`,
    tables: ['profiles'],
    filter: `id=eq.${userId}`,
    onChange: (_table, payload) => {
      if (payload.new.id === userId) onUpdate(payload.new as unknown as Profile);
    },
  });
}

/** Any change to profiles the user can see (admins: everyone). */
export function subscribeToProfiles(onChange: () => void): () => void {
  return subscribeToTables({
    channel: 'profiles-all',
    tables: ['profiles'],
    onChange: () => onChange(),
  });
}
