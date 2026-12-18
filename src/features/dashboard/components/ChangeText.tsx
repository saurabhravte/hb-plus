import { View } from 'react-native';
import { formatChange } from '@/core';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

/** "+4.0% vs prev. period". Up = blue, down = foreground (same rule as web). */
export function ChangeText({
  change,
  invert = false,
}: {
  change: number | null;
  invert?: boolean;
}) {
  if (change === null) {
    return (
      <Text size="xs" tone="muted">
        No previous data
      </Text>
    );
  }
  const up = change >= 0;
  const good = invert ? !up : up;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Icon name={up ? 'arrow-up' : 'arrow-down'} size={12} tone={good ? 'primary' : 'default'} />
      <Text size="xs" weight="semibold" tone={good ? 'primary' : 'default'}>
        {formatChange(change)}
      </Text>
      <Text size="xs" tone="muted">
        vs prev. period
      </Text>
    </View>
  );
}
