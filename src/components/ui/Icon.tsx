import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useTheme } from '@/theme/theme-context';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface IconProps {
  name: IconName;
  size?: number;
  color?: ComponentProps<typeof Ionicons>['color'];
  tone?: 'default' | 'muted' | 'primary' | 'onPrimary';
}

/** Vector icons from @expo/vector-icons (Ionicons set), coloured from the theme. */
export function Icon({ name, size = 18, color, tone = 'default' }: IconProps) {
  const { colors } = useTheme();
  const toneColor = {
    default: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
    onPrimary: colors.primaryForeground,
  }[tone];
  return <Ionicons name={name} size={size} color={color ?? toneColor} />;
}
