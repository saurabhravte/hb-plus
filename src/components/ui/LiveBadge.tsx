import { View } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

/** "Live" when the Realtime channel is connected, "Offline" otherwise. */
export function LiveBadge({ live }: { live: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityLabel={live ? 'Live updates on' : 'Live updates offline'}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 30,
        paddingHorizontal: 10,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
      }}
    >
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: live ? colors.primary : colors.mutedForeground,
        }}
      />
      <Text size="xs" weight="semibold" tone={live ? 'default' : 'muted'}>
        {live ? 'Live' : 'Offline'}
      </Text>
    </View>
  );
}
