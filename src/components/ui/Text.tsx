import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { fontFamily, fontSize, type FontWeight } from '@/core';
import { useTheme } from '@/theme/theme-context';

type Tone = 'default' | 'muted' | 'primary' | 'inverse' | 'onPrimary';

export interface TextProps extends RNTextProps {
  size?: keyof typeof fontSize;
  weight?: FontWeight;
  tone?: Tone;
}

/** All text in the app goes through here, so Manrope and theme colours apply everywhere. */
export function Text({
  size = 'base',
  weight = 'regular',
  tone = 'default',
  style,
  ...props
}: TextProps) {
  const { colors } = useTheme();
  const color = {
    default: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
    inverse: colors.background,
    onPrimary: colors.primaryForeground,
  }[tone];

  return (
    <RNText
      style={[
        {
          fontFamily: fontFamily[weight],
          fontSize: fontSize[size],
          lineHeight: Math.round(fontSize[size] * 1.4),
          color,
        },
        style,
      ]}
      {...props}
    />
  );
}
