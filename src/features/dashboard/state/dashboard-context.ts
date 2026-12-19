import { createContext, useContext } from 'react';
import type { AppError, Profile, SignInEvent, WorkspaceStats } from '@/core';

export interface LiveData {
  /** Team counts from the database (null until the first load). */
  stats: WorkspaceStats | null;
  /** Latest sign-ins: your own, or everyone's for admins. */
  recent: SignInEvent[];
  /** Every member, for admins. Empty for users (RLS would hide them anyway). */
  members: Profile[];
  /** True until the first load finishes. */
  loading: boolean;
  /** Set when the latest load failed (data from the previous load stays visible). */
  error: AppError | null;
  /** Time of the last successful load (ms). */
  updatedAt: number | null;
  /** Realtime channel connected. */
  isLive: boolean;
  reload: () => void;
}

export const LiveDataContext = createContext<LiveData | null>(null);

export function useLiveData(): LiveData {
  const context = useContext(LiveDataContext);
  if (!context) throw new Error('useLiveData must be used inside <LiveDataProvider>');
  return context;
}
