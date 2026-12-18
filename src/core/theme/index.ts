/**
 * Design tokens: shades of black, warm white and one vibrant blue.
 * Solid colours only (no gradients). Small radii for a crisp, minimal look.
 */
export const palette = {
  light: {
    background: '#FAF8F4',
    foreground: '#0B0B0C',
    card: '#FFFDF9',
    primary: '#1F6BFF',
    primaryForeground: '#FFFFFF',
    primarySoft: '#E8EFFF',
    secondary: '#F1EDE6',
    muted: '#F1EDE6',
    mutedForeground: '#6B665E',
    border: '#E6E0D6',
    dotEmpty: '#E6E0D6',
    overlay: 'rgba(11, 11, 12, 0.4)',
  },
  dark: {
    background: '#0A0A0A',
    foreground: '#F6F3EE',
    card: '#121212',
    primary: '#1F6BFF',
    primaryForeground: '#FFFFFF',
    primarySoft: '#14213D',
    secondary: '#1C1C1C',
    muted: '#1A1A1A',
    mutedForeground: '#A8A29A',
    border: '#262626',
    dotEmpty: '#2A2A2A',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = { [K in keyof (typeof palette)['light']]: string };

/** Corner radii in px: a little curve, never pill-shaped. Buttons use `md`. */
export const radius = { sm: 4, md: 6, lg: 8, full: 999 } as const;

/** Breakpoints for responsive layouts (window width in px). */
export const breakpoints = { tablet: 768, desktop: 1024 } as const;

/** Manrope everywhere: one bundled file per weight (assets/fonts). */
export const fontFamily = {
  regular: 'Manrope-Regular',
  medium: 'Manrope-Medium',
  semibold: 'Manrope-SemiBold',
  bold: 'Manrope-Bold',
  extrabold: 'Manrope-ExtraBold',
} as const;

export type FontWeight = keyof typeof fontFamily;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
} as const;
