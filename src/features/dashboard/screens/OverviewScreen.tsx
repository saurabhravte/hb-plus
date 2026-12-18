import { useMemo } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import {
  PERIODS,
  dailySeries,
  firstName,
  formatCompactCurrency,
  formatNumber,
  formatRelative,
  isAdmin,
  summarize,
  toDotLevels,
} from '@/core';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Segmented } from '@/components/ui/Segmented';
import { Separator } from '@/components/ui/Skeleton';
import { useAuth } from '@/features/auth/useAuth';
import { OrderRow } from '@/features/orders/components/OrderRow';
import { OrdersTable } from '@/features/orders/components/OrdersTable';
import { useNow } from '@/hooks/useNow';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { DashboardScreen } from '../components/DashboardScreen';
import { GeographyCard } from '../components/GeographyCard';
import { RevenueForecastCard } from '../components/RevenueForecastCard';
import { StatCard } from '../components/StatCard';
import { useLiveData } from '../state/dashboard-context';

export function OverviewScreen() {
  const { profile } = useAuth();
  const { orders, updatedAt, period, setPeriod } = useLiveData();
  const { isWide } = useResponsiveLayout();
  const now = useNow();

  const { summary, mini } = useMemo(() => {
    const series = dailySeries(orders, 14);
    const toColumns = (values: number[]) => toDotLevels(values, 7).map((level) => ({ level }));
    return {
      summary: summarize(orders, period),
      mini: {
        orders: toColumns(series.map((p) => p.orders)),
        pending: toColumns(series.map((p) => p.pending)),
        revenue: toColumns(series.map((p) => p.revenue)),
      },
    };
  }, [orders, period]);

  return (
    <DashboardScreen
      title={`Welcome back, ${firstName(profile)}`}
      subtitle={
        updatedAt ? `Last updated ${formatRelative(updatedAt, now)}` : 'Loading your store…'
      }
    >
      <Segmented
        label="Period"
        value={period}
        onChange={setPeriod}
        options={PERIODS.map((p) => ({ value: p.value, label: p.label }))}
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12 }}>
        <StatCard
          label="Orders"
          icon="bag-handle-outline"
          value={formatNumber(summary.orders.value)}
          change={summary.orders.change}
          columns={mini.orders}
          href="/orders"
        />
        <StatCard
          label="Pending orders"
          icon="time-outline"
          value={formatNumber(summary.pending.value)}
          change={summary.pending.change}
          columns={mini.pending}
          href="/orders"
          invertChange
        />
        <StatCard
          label="Revenue"
          icon="cash-outline"
          value={formatCompactCurrency(summary.revenue.value)}
          change={summary.revenue.change}
          columns={mini.revenue}
          href="/analytics"
        />
      </View>

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12 }}>
        <View style={{ flex: isWide ? 1.6 : undefined }}>
          <RevenueForecastCard orders={orders} summary={summary} />
        </View>
        <View style={{ flex: isWide ? 1 : undefined }}>
          <GeographyCard />
        </View>
      </View>

      <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        <View style={{ padding: 16 }}>
          <CardHeader
            title="Recent orders"
            action={
              <Button
                variant="outline"
                size="sm"
                label="View all"
                onPress={() => router.navigate('/orders')}
              />
            }
          />
        </View>
        {isWide ? (
          <OrdersTable orders={orders.slice(0, 6)} admin={isAdmin(profile)} />
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {orders.slice(0, 5).map((order, index) => (
              <View key={order.id}>
                {index > 0 && <Separator />}
                <OrderRow order={order} />
              </View>
            ))}
          </View>
        )}
      </Card>
    </DashboardScreen>
  );
}
