import { Children, type ReactNode } from 'react';
import { View } from 'react-native';
import { firstName, formatNumber, formatRelative, greeting, isAdmin, percentChange } from '@/core';
import { useAuth } from '@/features/auth/useAuth';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useNow } from '@/hooks/useNow';
import { ActivityCard } from '../components/ActivityCard';
import { ChangeText } from '../components/ChangeText';
import { DashboardScreen } from '../components/DashboardScreen';
import { ProfileCard } from '../components/ProfileCard';
import { RecentSignIns } from '../components/RecentSignIns';
import { SessionCard } from '../components/SessionCard';
import { StatCard } from '../components/StatCard';
import { useLiveData } from '../state/dashboard-context';

/**
 * Side by side on wide screens (each child gets a share of the width),
 * stacked on phones. Cards inside use flexGrow so a row's cards match heights.
 */
function Row({
  wide,
  weights = [],
  children,
}: {
  wide: boolean;
  weights?: number[];
  children: ReactNode;
}) {
  return (
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
      {Children.toArray(children).map((child, index) => (
        <View key={index} style={wide ? { flex: weights[index] ?? 1, minWidth: 0 } : undefined}>
          {child}
        </View>
      ))}
    </View>
  );
}

const plural = (n: number, word: string) => `${formatNumber(n)} ${word}${n === 1 ? '' : 's'}`;

/** The protected dashboard: your account, team numbers and activity. All from Supabase, live. */
export function OverviewScreen() {
  const { profile } = useAuth();
  const { stats, recent, updatedAt } = useLiveData();
  const { isWide } = useResponsiveLayout();
  const now = useNow(15_000);

  return (
    <DashboardScreen
      title={`${greeting(new Date(now))}, ${firstName(profile)}`}
      subtitle={
        updatedAt ? `Updated ${formatRelative(updatedAt, now)}` : 'Your account and team activity'
      }
    >
      {stats && (
        <>
          <Row wide={isWide} weights={[1.1, 1]}>
            <ProfileCard />
            <SessionCard />
          </Row>

          <Row wide={isWide}>
            <Row wide>
              <StatCard
                label="Team members"
                icon="people-outline"
                value={formatNumber(stats.members)}
                footer={`${plural(stats.admins, 'admin')} · ${formatNumber(stats.newMembers7d)} new this week`}
              />
              <StatCard
                label="Active today"
                icon="pulse-outline"
                value={formatNumber(stats.activeToday)}
                footer={`${plural(stats.signInsToday, 'sign-in')} today`}
              />
            </Row>
            <Row wide>
              <StatCard
                label="Sign-ins, 7 days"
                icon="log-in-outline"
                value={formatNumber(stats.signIns7d)}
                footer={<ChangeText change={percentChange(stats.signIns7d, stats.signInsPrev7d)} />}
              />
              <StatCard
                label="Your sign-ins"
                icon="person-outline"
                value={formatNumber(profile?.sign_in_count ?? 0)}
                footer="Since you joined"
              />
            </Row>
          </Row>

          <Row wide={isWide} weights={[1.4, 1]}>
            <ActivityCard stats={stats} />
            <RecentSignIns events={recent} team={isAdmin(profile)} />
          </Row>
        </>
      )}
    </DashboardScreen>
  );
}
