import { View } from 'react-native';
import { formatChange } from '@/core';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

/** "+20.0% vs previous 7 days". Up = blue, down = foreground. */
export function ChangeText({ change }: { change: number | null }) {
  if (change === null) {
    return (
      <Text size="xs" tone="muted">
        No activity the week before
      </Text>
    );
  }
  const up = change >= 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
      <Icon name={up ? 'arrow-up' : 'arrow-down'} size={12} tone={up ? 'primary' : 'default'} />
      <Text size="xs" weight="semibold" tone={up ? 'primary' : 'default'}>
        {formatChange(change)}
      </Text>
      <Text size="xs" tone="muted">
        vs previous 7 days
      </Text>
    </View>
  );
}
