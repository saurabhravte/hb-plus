import { View } from 'react-native';
import { busiestDay, formatIsoDay, formatNumber, scaleToLevels, type WorkspaceStats } from '@/core';
import { DotColumns } from '@/components/charts/DotColumns';
import { Card, CardHeader } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';

const ROWS = 8;

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text size="xs" tone="muted">
        {label}
      </Text>
      <Text size="xl" weight="bold">
        {value}
      </Text>
    </View>
  );
}

/** Team sign-ins per day (from `workspace_stats`), as a dot chart. */
export function ActivityCard({ stats }: { stats: WorkspaceStats }) {
  const { daily } = stats;
  const levels = scaleToLevels(
    daily.map((d) => d.count),
    ROWS,
  );
  const total = daily.reduce((sum, d) => sum + d.count, 0);
  const average = daily.length ? total / daily.length : 0;
  const busiest = busiestDay(daily);
  const first = daily[0];

  return (
    <Card style={{ flexGrow: 1 }}>
      <CardHeader
        title="Team sign-ins"
        description={`Last ${daily.length} days · ${formatNumber(total)} in total`}
      />
      <DotColumns
        fluid
        rows={ROWS}
        dot={12}
        gap={4}
        columns={levels.map((level) => ({ level }))}
        accessibilityLabel={daily.map((d) => `${formatIsoDay(d.date)}: ${d.count}`).join(', ')}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text size="xs" tone="muted">
          {first ? formatIsoDay(first.date) : ''}
        </Text>
        <Text size="xs" tone="muted">
          Today
        </Text>
      </View>
      <Separator />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Figure label="Today" value={formatNumber(stats.signInsToday)} />
        <Figure label="Last 7 days" value={formatNumber(stats.signIns7d)} />
        <Figure label="Daily average" value={average.toFixed(1)} />
      </View>
      <Text size="sm" tone="muted">
        {busiest
          ? `Busiest day: ${formatIsoDay(busiest.date)} with ${busiest.count} sign-in${busiest.count === 1 ? '' : 's'}.`
          : 'No sign-ins yet in this period.'}
      </Text>
    </Card>
  );
}
