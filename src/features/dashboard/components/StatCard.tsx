import type { ReactNode } from 'react';
import { View } from 'react-native';
import { radius } from '@/core';
import { Card } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

interface StatCardProps {
  label: string;
  value: string;
  icon: IconName;
  /** A line under the number: a hint, or a <ChangeText />. */
  footer?: ReactNode;
}

/** One key number from the database, with an icon and a short footer. */
export function StatCard({ label, value, icon, footer }: StatCardProps) {
  const { colors } = useTheme();
  return (
    <Card style={{ flexGrow: 1, gap: 10 }}>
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
        <Text size="sm" weight="semibold" numberOfLines={2} style={{ flex: 1 }}>
          {label}
        </Text>
      </View>
      <Text
        size="3xl"
        weight="bold"
        style={{ letterSpacing: -0.6 }}
        accessibilityLabel={`${label}: ${value}`}
      >
        {value}
      </Text>
      {typeof footer === 'string' ? (
        <Text size="xs" tone="muted" numberOfLines={2}>
          {footer}
        </Text>
      ) : (
        footer
      )}
    </Card>
  );
}
