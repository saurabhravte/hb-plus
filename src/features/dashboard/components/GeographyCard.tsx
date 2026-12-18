import { useMemo } from 'react';
import { View } from 'react-native';
import { formatPercent, ordersByCountry, summarizeCustomers } from '@/core';
import { DotMap } from '@/components/charts/DotMap';
import { Card } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useLiveData } from '../state/dashboard-context';

export function GeographyCard() {
  const { orders, countries } = useLiveData();
  const { shares, customers } = useMemo(
    () => ({ shares: ordersByCountry(orders), customers: summarizeCustomers(orders) }),
    [orders],
  );
  const top = shares[0];
  const topName = countries.find((c) => c.code === top?.country)?.name ?? top?.country ?? '—';

  const stats = [
    { label: 'Customers', value: String(customers.length) },
    { label: 'Countries', value: String(shares.length) },
    { label: `Top: ${topName}`, value: formatPercent(top?.share ?? 0, 0) },
  ];

  return (
    <Card style={{ flex: 1 }}>
      <Text weight="semibold">Customer geography</Text>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <DotMap shares={shares} countries={countries} />
      </View>
      <Separator />
      <View style={{ flexDirection: 'row' }}>
        {stats.map((stat) => (
          <View key={stat.label} style={{ flex: 1, gap: 2 }}>
            <Text size="xs" tone="muted" numberOfLines={1}>
              {stat.label}
            </Text>
            <Text size="lg" weight="bold">
              {stat.value}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
