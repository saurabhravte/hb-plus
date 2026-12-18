import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { reportError, type AppError, type PeriodDays } from '@/core';
import { listOrders } from '@/features/orders/orders.service';
import { listCountries, listDepartments } from '@/features/reference/reference.service';
import { listCampaigns, listIntegrations } from '@/features/workspace/workspace.service';
import { subscribeToTables, type LiveTable } from '@/lib/realtime';
import { LiveDataContext, type LiveData } from './dashboard-context';

type Collections = Pick<
  LiveData,
  'orders' | 'campaigns' | 'integrations' | 'countries' | 'departments'
>;

const EMPTY: Collections = {
  orders: [],
  campaigns: [],
  integrations: [],
  countries: [],
  departments: [],
};

/** Which collection to refetch when a table changes. */
const AFFECTS: Record<LiveTable, 'orders' | 'workspace' | null> = {
  orders: 'orders',
  customers: 'orders',
  products: 'orders',
  campaigns: 'workspace',
  integrations: 'workspace',
  profiles: null,
};

/**
 * Loads every dashboard collection from Supabase once, then keeps it current
 * with Realtime: any insert/update/delete on the store tables triggers a
 * (debounced) refetch, so every screen on every device updates live.
 * Nothing on the dashboard is hard-coded.
 */
export function LiveDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Collections>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [period, setPeriod] = useState<PeriodDays>(7);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const run = useCallback(async (part: 'all' | 'orders' | 'workspace') => {
    try {
      if (part === 'orders') {
        const orders = await listOrders();
        setData((prev) => ({ ...prev, orders }));
      } else if (part === 'workspace') {
        const [campaigns, integrations] = await Promise.all([listCampaigns(), listIntegrations()]);
        setData((prev) => ({ ...prev, campaigns, integrations }));
      } else {
        const [orders, campaigns, integrations, countries, departments] = await Promise.all([
          listOrders(),
          listCampaigns(),
          listIntegrations(),
          listCountries(),
          listDepartments(),
        ]);
        setData({ orders, campaigns, integrations, countries, departments });
      }
      setError(null);
      setUpdatedAt(Date.now());
    } catch (err) {
      setError(reportError(err, { op: `liveData.${part}` }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void run('all');
    const pending = timers.current;
    const unsubscribe = subscribeToTables({
      channel: 'store-live',
      tables: ['orders', 'customers', 'products', 'campaigns', 'integrations'],
      onStatus: setIsLive,
      onChange: (table) => {
        const part = AFFECTS[table];
        if (!part) return;
        // Bursts (e.g. the simulation inserting and settling) cause one refetch.
        clearTimeout(pending[part]);
        pending[part] = setTimeout(() => void run(part), 400);
      },
    });
    return () => {
      unsubscribe();
      Object.values(pending).forEach(clearTimeout);
    };
  }, [run]);

  const reload = useCallback(() => {
    void run('all');
  }, [run]);

  const value = useMemo<LiveData>(
    () => ({ ...data, loading, error, updatedAt, isLive, reload, period, setPeriod }),
    [data, loading, error, updatedAt, isLive, reload, period],
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}
