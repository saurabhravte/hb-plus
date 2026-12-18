import { useMemo } from 'react';
import { View } from 'react-native';
import {
  PERIODS,
  dailySeries,
  formatCurrency,
  formatNumber,
  formatPercent,
  ordersInPeriod,
  ordersByCountry,
  statusBreakdown,
  summarize,
  toDotLevels,
  topProducts,
} from '@/core';
import { DotColumns } from '@/components/charts/DotColumns';
import { Card, CardHeader } from '@/components/ui/Card';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { ChangeText } from '@/features/dashboard/components/ChangeText';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useTheme } from '@/theme/theme-context';

function BarRow({ label, value, ratio }: { label: string; value: string; ratio: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <Text size="sm" weight="medium" numberOfLines={1} style={{ flex: 1 }}>
          {label}
        </Text>
        <Text size="sm" weight="semibold">
          {value}
        </Text>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.dotEmpty }}>
        <View
          style={{
            height: 6,
            borderRadius: 3,
            backgroundColor: colors.primary,
            width: `${Math.max(2, ratio * 100)}%`,
          }}
        />
      </View>
    </View>
  );
}

export function AnalyticsScreen() {
  const { orders, countries, period, setPeriod } = useLiveData();
  const { colors } = useTheme();
  const { isWide } = useResponsiveLayout();
  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;
  const column = { flex: isWide ? 1 : undefined } as const;

  const data = useMemo(() => {
    const series = dailySeries(orders, period);
    const inPeriod = ordersInPeriod(orders, period);
    return {
      series,
      summary: summarize(orders, period),
      products: topProducts(inPeriod),
      statuses: statusBreakdown(inPeriod),
      countries: ordersByCountry(inPeriod).slice(0, 5),
      total: inPeriod.length || 1,
    };
  }, [orders, period]);

  const metrics = [
    {
      label: 'Revenue',
      value: formatCurrency(data.summary.revenue.value),
      change: data.summary.revenue.change,
    },
    {
      label: 'Orders',
      value: formatNumber(data.summary.orders.value),
      change: data.summary.orders.change,
    },
    {
      label: 'Avg. order',
      value: formatCurrency(data.summary.averageOrderValue.value),
      change: data.summary.averageOrderValue.change,
    },
    {
      label: 'Refunds',
      value: formatNumber(data.summary.refunded.value),
      change: data.summary.refunded.change,
      invert: true,
    },
  ];

  return (
    <DashboardScreen title="Analytics" subtitle="Trends, products and regions">
      <Segmented
        label="Period"
        value={period}
        onChange={setPeriod}
        options={PERIODS.map((p) => ({ value: p.value, label: p.label }))}
      />

      <Card>
        <CardHeader title="Revenue by day" description="Refunds excluded" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>
          {metrics.map((metric) => (
            <View key={metric.label} style={{ width: isWide ? '25%' : '50%', gap: 2 }}>
              <Text size="xs" tone="muted">
                {metric.label}
              </Text>
              <Text size="xl" weight="bold">
                {metric.value}
              </Text>
              <ChangeText change={metric.change} invert={metric.invert} />
            </View>
          ))}
        </View>
        <DotColumns
          columns={toDotLevels(
            data.series.map((p) => p.revenue),
            10,
          ).map((level) => ({ level }))}
          rows={10}
          dot={period === 90 ? 6 : 9}
          lanes={period === 7 ? 4 : 1}
          gap={period === 90 ? 1 : 3}
          fluid
          accessibilityLabel="Revenue per day"
        />
      </Card>

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12, alignItems: 'stretch' }}>
        <Card style={column}>
          <CardHeader title="Top products" />
          {data.products.map((product) => (
            <BarRow
              key={product.product}
              label={`${product.product} · ${product.units} sold`}
              value={formatCurrency(product.revenue)}
              ratio={product.revenue / (data.products[0]?.revenue || 1)}
            />
          ))}
        </Card>

        <Card style={column}>
          <CardHeader title="Order status" />
          <View
            style={{
              flexDirection: 'row',
              height: 10,
              borderRadius: 5,
              overflow: 'hidden',
              backgroundColor: colors.dotEmpty,
            }}
          >
            <View
              style={{
                width: `${(data.statuses.paid / data.total) * 100}%`,
                backgroundColor: colors.primary,
              }}
            />
            <View
              style={{
                width: `${(data.statuses.pending / data.total) * 100}%`,
                backgroundColor: colors.primary,
                opacity: 0.3,
              }}
            />
          </View>
          <View style={{ flexDirection: 'row' }}>
            {(
              [
                ['Paid', data.statuses.paid],
                ['Pending', data.statuses.pending],
                ['Refunded', data.statuses.refunded],
              ] as const
            ).map(([label, count]) => (
              <View key={label} style={{ flex: 1 }}>
                <Text size="xs" tone="muted">
                  {label}
                </Text>
                <Text size="xl" weight="bold">
                  {count}
                </Text>
                <Text size="xs" tone="muted">
                  {formatPercent(count / data.total, 0)}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={column}>
          <CardHeader title="Orders by country" />
          {data.countries.map((country) => (
            <BarRow
              key={country.country}
              label={countryName(country.country)}
              value={`${country.orders} · ${formatPercent(country.share, 0)}`}
              ratio={country.share / (data.countries[0]?.share || 1)}
            />
          ))}
        </Card>
      </View>
    </DashboardScreen>
  );
}
