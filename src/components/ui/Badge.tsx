import { StyleSheet, View } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

type Variant = 'default' | 'soft' | 'secondary' | 'outline' | 'muted';

/** Same variants as the web Badge. `dot` adds a small status dot. */
export function Badge({
  label,
  variant = 'default',
  dot,
}: {
  label: string;
  variant?: Variant;
  dot?: string;
}) {
  const { colors } = useTheme();
  const look = {
    default: { bg: colors.primary, fg: colors.primaryForeground, border: 'transparent' },
    soft: { bg: colors.primarySoft, fg: colors.primary, border: 'transparent' },
    secondary: { bg: colors.secondary, fg: colors.foreground, border: 'transparent' },
    outline: { bg: 'transparent', fg: colors.foreground, border: colors.border },
    muted: { bg: colors.muted, fg: colors.mutedForeground, border: 'transparent' },
  }[variant];

  return (
    <View style={[styles.badge, { backgroundColor: look.bg, borderColor: look.border }]}>
      {dot && <View style={[styles.dot, { backgroundColor: dot }]} />}
      <Text size="xs" weight="semibold" style={{ color: look.fg, lineHeight: 16 }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
