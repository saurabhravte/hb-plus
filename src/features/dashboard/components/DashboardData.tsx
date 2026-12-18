import type { ReactNode } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useLiveData } from '../state/dashboard-context';

/** Skeleton on first load, retryable ErrorState on failure, otherwise the screen (same as web). */
export function DashboardData({ children }: { children: ReactNode }) {
  const { orders, loading, error, reload } = useLiveData();

  if (error && orders.length === 0) {
    return (
      <Card>
        <ErrorState error={error} onRetry={reload} />
      </Card>
    );
  }
  if (loading && orders.length === 0) {
    return (
      <>
        <Skeleton style={{ height: 130 }} />
        <Skeleton style={{ height: 130 }} />
        <Skeleton style={{ height: 260 }} />
      </>
    );
  }
  return <>{children}</>;
}
