import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { PageHeader } from '@/components/layout/PageHeader';
import { Screen } from '@/components/layout/Screen';
import { LiveBadge } from '@/components/ui/LiveBadge';
import { ThemeToggle } from '@/theme/ThemeControls';
import { useLiveData } from '../state/dashboard-context';
import { DashboardData } from './DashboardData';

interface DashboardScreenProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Skip the dashboard loading/error gate (screens that need only the profile). */
  ungated?: boolean;
  children: ReactNode;
}

/** Shell for every signed-in screen: header, live status, theme, pull-to-refresh, data states. */
export function DashboardScreen({
  title,
  subtitle,
  actions,
  ungated,
  children,
}: DashboardScreenProps) {
  const { loading, reload, isLive } = useLiveData();
  return (
    <Screen
      insideTabs={Platform.OS !== 'web'}
      header={
        <PageHeader
          title={title}
          subtitle={subtitle}
          actions={
            <>
              {actions}
              <LiveBadge live={isLive} />
              <ThemeToggle />
            </>
          }
        />
      }
      refreshing={loading}
      onRefresh={reload}
    >
      {ungated ? children : <DashboardData>{children}</DashboardData>}
    </Screen>
  );
}
