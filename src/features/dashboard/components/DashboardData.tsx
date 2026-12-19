import type { ReactNode } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useLiveData } from '../state/dashboard-context';

/** Skeleton on first load, retryable ErrorState on failure, otherwise the screen. */
export function DashboardData({ children }: { children: ReactNode }) {
  const { stats, loading, error, reload } = useLiveData();

  if (error && !stats) {
    return (
      <Card>
        <ErrorState error={error} onRetry={reload} />
      </Card>
    );
  }
  if (loading && !stats) {
    return (
      <>
        <Skeleton style={{ height: 180 }} />
        <Skeleton style={{ height: 110 }} />
        <Skeleton style={{ height: 240 }} />
      </>
    );
  }
  return <>{children}</>;
}
