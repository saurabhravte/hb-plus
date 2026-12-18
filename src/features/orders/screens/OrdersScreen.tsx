import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { filterOrders, isAdmin, statusBreakdown, type StatusFilter } from '@/core';
import { EmptyState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Segmented } from '@/components/ui/Segmented';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { OrderRow } from '../components/OrderRow';
import { OrdersTable } from '../components/OrdersTable';

const PAGE = 20;

export function OrdersScreen() {
  const { orders } = useLiveData();
  const { profile } = useAuth();
  const { isWide } = useResponsiveLayout();
  const admin = isAdmin(profile);
  const [status, setStatus] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE);

  const counts = useMemo(() => statusBreakdown(orders), [orders]);
  const filtered = useMemo(() => filterOrders(orders, { status, query }), [orders, status, query]);
  const shown = filtered.slice(0, visible);

  const options = [
    { value: 'all' as const, label: `All ${orders.length}` },
    { value: 'pending' as const, label: `Pending ${counts.pending}` },
    { value: 'paid' as const, label: `Paid ${counts.paid}` },
    { value: 'refunded' as const, label: `Refunded ${counts.refunded}` },
  ];

  return (
    <DashboardScreen
      title="Orders"
      subtitle={admin ? 'Every order. Admins can update status.' : 'Every order and its status'}
    >
      <View
        style={{
          flexDirection: isWide ? 'row' : 'column',
          gap: 12,
          alignItems: isWide ? 'center' : 'stretch',
        }}
      >
        <View style={{ flex: isWide ? 1 : undefined }}>
          <Segmented
            label="Filter by status"
            value={status}
            options={options}
            onChange={(value) => {
              setStatus(value);
              setVisible(PAGE);
            }}
          />
        </View>
        <View style={{ width: isWide ? 320 : undefined }}>
          <Input
            icon="search"
            placeholder="Search ID, customer or product"
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              setVisible(PAGE);
            }}
            autoCapitalize="none"
            returnKeyType="search"
          />
        </View>
      </View>

      <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon="search-outline"
            title="No orders found"
            description="Try a different search or status."
          />
        ) : isWide ? (
          <OrdersTable orders={shown} admin={admin} />
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {shown.map((order, index) => (
              <View key={order.id}>
                {index > 0 && <Separator />}
                <OrderRow order={order} admin={admin} />
              </View>
            ))}
          </View>
        )}
      </Card>

      {filtered.length > 0 && (
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Text size="xs" tone="muted">
            Showing {shown.length} of {filtered.length}
          </Text>
          {visible < filtered.length && (
            <Button
              variant="outline"
              size="sm"
              label="Show more"
              onPress={() => setVisible(visible + PAGE)}
            />
          )}
        </View>
      )}
    </DashboardScreen>
  );
}
