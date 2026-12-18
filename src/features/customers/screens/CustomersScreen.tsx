import { useMemo } from 'react';
import { View } from 'react-native';
import {
  PERIODS,
  formatCurrency,
  formatDate,
  formatPercent,
  summarize,
  summarizeCustomers,
  type CustomerSummary,
} from '@/core';
import { Avatar } from '@/components/ui/Avatar';
import { Card, CardHeader } from '@/components/ui/Card';
import { Segmented } from '@/components/ui/Segmented';
import { Separator } from '@/components/ui/Skeleton';
import { Cell, Table, type Column } from '@/components/ui/Table';
import { Text } from '@/components/ui/Text';
import { ChangeText } from '@/features/dashboard/components/ChangeText';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

export function CustomersScreen() {
  const { orders, countries, period, setPeriod } = useLiveData();
  const { isWide } = useResponsiveLayout();
  const { customers, summary } = useMemo(
    () => ({ customers: summarizeCustomers(orders), summary: summarize(orders, period) }),
    [orders, period],
  );
  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;
  const repeat = customers.filter((c) => c.orders > 1).length;
  const lifetime = customers.reduce((sum, c) => sum + c.spent, 0) / (customers.length || 1);

  const stats = [
    {
      label: 'Active customers',
      value: String(summary.customers.value),
      foot: <ChangeText change={summary.customers.change} />,
    },
    {
      label: 'Repeat buyers',
      value: formatPercent(customers.length ? repeat / customers.length : 0, 0),
      foot: (
        <Text size="xs" tone="muted">
          {repeat} of {customers.length}, all time
        </Text>
      ),
    },
    {
      label: 'Avg. lifetime value',
      value: formatCurrency(lifetime),
      foot: (
        <Text size="xs" tone="muted">
          Refunds excluded
        </Text>
      ),
    },
  ];

  const columns: Column<CustomerSummary>[] = [
    {
      key: 'name',
      title: 'Customer',
      flex: 2,
      render: (c) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar name={c.name} size={30} />
          <View>
            <Cell weight="semibold">{c.name}</Cell>
            <Text size="xs" tone="muted">
              {c.email}
            </Text>
          </View>
        </View>
      ),
    },
    {
      key: 'country',
      title: 'Country',
      flex: 1.2,
      render: (c) => <Cell>{countryName(c.country)}</Cell>,
    },
    {
      key: 'orders',
      title: 'Orders',
      flex: 0.6,
      align: 'right',
      render: (c) => <Cell>{c.orders}</Cell>,
    },
    {
      key: 'spent',
      title: 'Spent',
      flex: 0.9,
      align: 'right',
      render: (c) => <Cell weight="semibold">{formatCurrency(c.spent)}</Cell>,
    },
    {
      key: 'last',
      title: 'Last order',
      flex: 1,
      render: (c) => <Cell tone="muted">{formatDate(c.lastOrderAt)}</Cell>,
    },
  ];

  return (
    <DashboardScreen title="Customers" subtitle="Who buys and how much">
      <Segmented
        label="Period"
        value={period}
        onChange={setPeriod}
        options={PERIODS.map((p) => ({ value: p.value, label: p.label }))}
      />

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12 }}>
        {stats.map((stat) => (
          <Card key={stat.label} style={{ flex: 1, gap: 4 }}>
            <Text size="sm" weight="semibold">
              {stat.label}
            </Text>
            <Text size="3xl" weight="bold">
              {stat.value}
            </Text>
            {stat.foot}
          </Card>
        ))}
      </View>

      <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        <View style={{ padding: 16 }}>
          <CardHeader title="All customers" description="Ranked by spend, refunds excluded" />
        </View>
        {isWide ? (
          <Table columns={columns} rows={customers} rowKey={(c) => c.email} />
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {customers.map((customer, index) => (
              <View key={customer.email}>
                {index > 0 && <Separator />}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    paddingVertical: 12,
                  }}
                >
                  <Avatar name={customer.name} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text size="sm" weight="semibold" numberOfLines={1}>
                      {customer.name}
                    </Text>
                    <Text size="xs" tone="muted" numberOfLines={1}>
                      {countryName(customer.country)} · {customer.orders} orders · last{' '}
                      {formatDate(customer.lastOrderAt)}
                    </Text>
                  </View>
                  <Text size="sm" weight="bold">
                    {formatCurrency(customer.spent)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>
    </DashboardScreen>
  );
}
