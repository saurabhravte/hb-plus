import { View } from 'react-native';
import { radius } from '@/core';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

/** Logo mark: black/warm-white tile with a blue dot (same as web). */
export function Logo({ size = 32, showName = true }: { size?: number; showName?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius.md,
          backgroundColor: colors.foreground,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          weight="extrabold"
          tone="inverse"
          style={{ fontSize: size * 0.44, lineHeight: size * 0.6 }}
        >
          H
        </Text>
        <View
          style={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: size * 0.32,
            height: size * 0.32,
            borderRadius: size,
            backgroundColor: colors.primary,
            borderWidth: 2,
            borderColor: colors.background,
          }}
        />
      </View>
      {showName && (
        <Text size="lg" weight="bold">
          HBPLUS
        </Text>
      )}
    </View>
  );
}
