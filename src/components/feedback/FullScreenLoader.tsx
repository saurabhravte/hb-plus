import { ActivityIndicator, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

/** Shown while the stored session is restored, so protected screens never flash. */
export function FullScreenLoader({ label = 'Loading…' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        backgroundColor: colors.background,
      }}
    >
      <ActivityIndicator color={colors.primary} />
      <Text size="sm" tone="muted">
        {label}
      </Text>
    </View>
  );
}
