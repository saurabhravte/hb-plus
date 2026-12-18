import { supabase } from './supabase';

export type LiveTable =
  'orders' | 'customers' | 'products' | 'campaigns' | 'integrations' | 'profiles';

interface SubscribeOptions {
  /** Unique channel name per subscriber. */
  channel: string;
  tables: readonly LiveTable[];
  /** Called with the table that changed (any insert, update or delete). */
  onChange: (table: LiveTable, payload: { new: Record<string, unknown> }) => void;
  /** Connected / disconnected, for the "Live" indicator. */
  onStatus?: (connected: boolean) => void;
  /** Optional row filter, e.g. `id=eq.<uuid>`. */
  filter?: string;
}

/**
 * Subscribes to Postgres changes through Supabase Realtime and returns an
 * unsubscribe function. Realtime applies RLS, so only rows the user may read
 * are delivered.
 */
export function subscribeToTables({
  channel,
  tables,
  onChange,
  onStatus,
  filter,
}: SubscribeOptions): () => void {
  const realtime = supabase.channel(channel);
  for (const table of tables) {
    realtime.on(
      'postgres_changes',
      { event: '*', schema: 'public', table, ...(filter ? { filter } : {}) },
      (payload) => onChange(table, { new: (payload.new ?? {}) as Record<string, unknown> }),
    );
  }
  realtime.subscribe((status) => onStatus?.(status === 'SUBSCRIBED'));
  return () => {
    void supabase.removeChannel(realtime);
  };
}
