import { createContext, useContext } from 'react';
import type {
  AppError,
  Campaign,
  Country,
  Department,
  Integration,
  Order,
  PeriodDays,
} from '@/core';

export interface LiveData {
  orders: Order[];
  campaigns: Campaign[];
  integrations: Integration[];
  countries: Country[];
  departments: Department[];
  /** True until the first load finishes. */
  loading: boolean;
  /** Set when the latest load failed (data from the previous load stays visible). */
  error: AppError | null;
  /** Time of the last change received or loaded (ms). */
  updatedAt: number | null;
  /** Realtime channel connected. */
  isLive: boolean;
  reload: () => void;
  period: PeriodDays;
  setPeriod: (period: PeriodDays) => void;
}

export const LiveDataContext = createContext<LiveData | null>(null);

export function useLiveData(): LiveData {
  const context = useContext(LiveDataContext);
  if (!context) throw new Error('useLiveData must be used inside <LiveDataProvider>');
  return context;
}
