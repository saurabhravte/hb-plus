import { useState } from 'react';
import type { Order } from '@/core';
import { useToast } from '@/components/feedback/toast';
import { Button } from '@/components/ui/Button';
import { updateOrderStatus } from '../orders.service';

/**
 * Admin-only next step for an order: pending → paid, paid → refunded.
 * The database enforces "admins only" (RLS); every client sees the change live.
 */
export function OrderAction({ order }: { order: Order }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const next = order.status === 'pending' ? 'paid' : order.status === 'paid' ? 'refunded' : null;
  if (!next) return null;

  const run = async () => {
    setBusy(true);
    try {
      await updateOrderStatus(order.id, next);
      toast.success(next === 'paid' ? 'Marked as paid' : 'Order refunded', order.reference);
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      label={next === 'paid' ? 'Mark paid' : 'Refund'}
      loading={busy}
      onPress={() => void run()}
    />
  );
}
