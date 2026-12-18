import { Pressable, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { radius } from '@/core';
import { DotColumns, type DotColumn } from '@/components/charts/DotColumns';
import { Card } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';
import { ChangeText } from './ChangeText';

interface StatCardProps {
  label: string;
  value: string;
  change: number | null;
  icon: IconName;
  columns: readonly DotColumn[];
  href?: Href;
  invertChange?: boolean;
}

/** Key number + trend + mini dot chart (same card as web). */
export function StatCard({
  label,
  value,
  change,
  icon,
  columns,
  href,
  invertChange,
}: StatCardProps) {
  const { colors } = useTheme();
  return (
    <Card style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: radius.sm,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={15} tone="primary" />
        </View>
        <Text size="sm" weight="semibold" style={{ flex: 1 }}>
          {label}
        </Text>
        {href && (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Open ${label}`}
            onPress={() => router.push(href)}
            hitSlop={8}
          >
            <Icon name="arrow-forward" size={16} tone="muted" />
          </Pressable>
        )}
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <View style={{ gap: 4 }}>
          <Text size="3xl" weight="bold" style={{ letterSpacing: -0.6 }}>
            {value}
          </Text>
          <ChangeText change={change} invert={invertChange} />
        </View>
        <DotColumns
          columns={columns}
          rows={7}
          dot={4}
          gap={3}
          accessibilityLabel={`${label} per day`}
        />
      </View>
    </Card>
  );
}
