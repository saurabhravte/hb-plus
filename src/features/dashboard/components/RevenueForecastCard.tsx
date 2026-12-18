import { useMemo } from 'react';
import { View } from 'react-native';
import {
  dailySeries,
  forecastRevenue,
  formatChange,
  formatCurrency,
  formatDay,
  toDotLevels,
  type Order,
  type Summary,
} from '@/core';
import { DotColumns } from '@/components/charts/DotColumns';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';
import { ChangeText } from './ChangeText';

const HISTORY_DAYS = 21;
const FORECAST_DAYS = 7;

/** Last 21 days of revenue (solid) + a 7-day projection (faint), same as web. */
export function RevenueForecastCard({
  orders,
  summary,
}: {
  orders: readonly Order[];
  summary: Summary;
}) {
  const { colors } = useTheme();
  const { columns, projectedChange, start, today, end } = useMemo(() => {
    const series = dailySeries(orders, HISTORY_DAYS);
    const forecast = forecastRevenue(series, FORECAST_DAYS);
    const levels = toDotLevels(
      [...series, ...forecast].map((p) => p.revenue),
      10,
    );
    const last7 = series.slice(-FORECAST_DAYS).reduce((sum, p) => sum + p.revenue, 0);
    const next7 = forecast.reduce((sum, p) => sum + p.revenue, 0);
    return {
      columns: levels.map((level, i) => ({
        level,
        tone: i < series.length ? ('solid' as const) : ('faint' as const),
      })),
      projectedChange: last7 === 0 ? null : ((next7 - last7) / last7) * 100,
      start: series[0]?.date,
      today: series[series.length - 1]?.date,
      end: forecast[forecast.length - 1]?.date,
    };
  }, [orders]);

  const day = (date?: string) => (date ? formatDay(`${date}T00:00:00Z`) : '');

  return (
    <Card style={{ flex: 1 }}>
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <Text weight="semibold">Revenue forecast</Text>
        <Badge
          variant="soft"
          label={`Next ${FORECAST_DAYS} days ${formatChange(projectedChange)}`}
        />
      </View>
      <View style={{ gap: 4 }}>
        <Text size="3xl" weight="bold" style={{ letterSpacing: -0.6 }}>
          {formatCurrency(summary.revenue.value)}
        </Text>
        <ChangeText change={summary.revenue.change} />
      </View>
      <DotColumns
        columns={columns}
        rows={10}
        dot={8}
        gap={3}
        fluid
        accessibilityLabel="Daily revenue for the last 21 days and the projected next 7 days"
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text size="xs" tone="muted">
          {day(start)}
        </Text>
        <Text size="xs" weight="semibold">
          Today · {day(today)}
        </Text>
        <Text size="xs" tone="muted">
          {day(end)}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
          <Text size="xs" tone="muted">
            Actual
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: colors.primary,
              opacity: 0.3,
            }}
          />
          <Text size="xs" tone="muted">
            Projected
          </Text>
        </View>
      </View>
    </Card>
  );
}
