import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'default' | 'secondary' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps {
  label?: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

const HEIGHT: Record<Size, number> = { sm: 32, md: 40, lg: 46, icon: 38 };

/** shadcn-style button: default / secondary / outline / ghost, 6 px corners. */
export function Button({
  label,
  onPress,
  variant = 'default',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
  children,
}: ButtonProps) {
  const { colors } = useTheme();
  const inactive = disabled || loading;

  const background = {
    default: colors.primary,
    secondary: colors.secondary,
    outline: colors.card,
    ghost: 'transparent',
  }[variant];
  // Web: a subtle hover tint (React Native Web passes `hovered`).
  const hoverBackground = variant === 'default' ? colors.primary : colors.secondary;
  const tone = variant === 'default' ? 'onPrimary' : 'default';
  const iconTone = variant === 'default' ? 'onPrimary' : 'default';

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed, hovered }: PressableStateCallbackType & { hovered?: boolean }) => [
        styles.base,
        {
          height: HEIGHT[size],
          paddingHorizontal: size === 'icon' ? 0 : size === 'sm' ? 12 : 16,
          width: size === 'icon' ? HEIGHT.icon : undefined,
          backgroundColor: hovered && !inactive ? hoverBackground : background,
          borderColor: variant === 'outline' ? colors.border : 'transparent',
          opacity: inactive ? 0.5 : pressed ? 0.85 : hovered && variant === 'default' ? 0.92 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'default' ? colors.primaryForeground : colors.foreground}
        />
      ) : (
        icon && <Icon name={icon} size={size === 'sm' ? 15 : 18} tone={iconTone} />
      )}
      {label && (
        <Text
          size={size === 'sm' ? 'xs' : size === 'lg' ? 'base' : 'sm'}
          weight="semibold"
          tone={tone}
        >
          {label}
        </Text>
      )}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={16} tone={iconTone} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
  },
});
