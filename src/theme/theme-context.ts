import { createContext, useContext } from 'react';
import { palette, type ColorScheme, type ThemeColors } from '@/core';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface ThemeContextValue {
  preference: ThemePreference;
  scheme: ColorScheme;
  colors: ThemeColors;
  setPreference: (preference: ThemePreference) => void;
  toggle: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Used outside the provider (e.g. the root error boundary): plain light theme. */
const FALLBACK: ThemeContextValue = {
  preference: 'light',
  scheme: 'light',
  colors: palette.light,
  setPreference: () => undefined,
  toggle: () => undefined,
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext) ?? FALLBACK;
}
