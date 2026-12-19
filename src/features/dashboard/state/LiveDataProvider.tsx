import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import {
  deviceTimeZone,
  isAdmin,
  reportError,
  type AppError,
  type Profile,
  type SignInEvent,
  type WorkspaceStats,
} from '@/core';
import { fetchWorkspaceStats, listRecentSignIns } from '@/features/activity/activity.service';
import { useAuth } from '@/features/auth/useAuth';
import { listProfiles } from '@/features/profile/profile.service';
import { subscribeToTables } from '@/lib/realtime';
import { LiveDataContext, type LiveData } from './dashboard-context';

/** Team counts include other people's sign-ins, which Realtime only sends to admins. */
const REFRESH_EVERY_MS = 30_000;

/**
 * Loads the dashboard data from Supabase and keeps it current:
 *  - Realtime: any change to profiles or sign-ins you can see reloads at once
 *    (debounced), so a new sign-in or role change shows up live;
 *  - every 30 s and whenever the app comes back to the foreground, for the
 *    team-wide counts.
 * Nothing on the dashboard is hard-coded or sample data.
 */
export function LiveDataProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const admin = isAdmin(profile);
  const [stats, setStats] = useState<WorkspaceStats | null>(null);
  const [recent, setRecent] = useState<SignInEvent[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [isLive, setIsLive] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const [nextStats, nextRecent, nextMembers] = await Promise.all([
        fetchWorkspaceStats(deviceTimeZone()),
        listRecentSignIns(6),
        admin ? listProfiles() : Promise.resolve<Profile[]>([]),
      ]);
      setStats(nextStats);
      setRecent(nextRecent);
      setMembers(nextMembers);
      setError(null);
      setUpdatedAt(Date.now());
    } catch (err) {
      setError(reportError(err, { op: 'liveData.load' }));
    } finally {
      setLoading(false);
    }
  }, [admin]);

  useEffect(() => {
    void load();
    const unsubscribe = subscribeToTables({
      channel: `dashboard-live-${admin ? 'admin' : 'user'}`,
      tables: ['profiles', 'sign_in_events'],
      onStatus: setIsLive,
      onChange: () => {
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => void load(), 400);
      },
    });
    const interval = setInterval(() => void load(), REFRESH_EVERY_MS);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void load();
    });
    return () => {
      unsubscribe();
      clearInterval(interval);
      clearTimeout(debounce.current);
      appState.remove();
    };
  }, [load, admin]);

  const reload = useCallback(() => {
    void load();
  }, [load]);

  const value = useMemo<LiveData>(
    () => ({ stats, recent, members, loading, error, updatedAt, isLive, reload }),
    [stats, recent, members, loading, error, updatedAt, isLive, reload],
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}
