import { ORDER_COLUMNS, parseOrder, reportError, type Order, type OrderStatus } from '@/core';
import { supabase } from '@/lib/supabase';

/** All orders (newest first) from the order_details view. RLS: allowed-domain users only. */
export async function listOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('order_details')
    .select(ORDER_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(2000);
  if (error) throw reportError(error, { op: 'orders.list' });
  return (data ?? []).map((row) => parseOrder(row as Record<string, unknown>));
}

/** Admin only (RLS). Every client sees the change through Realtime. */
export async function updateOrderStatus(id: number, status: OrderStatus): Promise<void> {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select('id');
  if (error) throw reportError(error, { op: 'orders.updateStatus' });
  if (!data || data.length === 0) throw reportError({ code: '42501', message: 'No row updated' });
}
