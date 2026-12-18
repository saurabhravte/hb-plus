import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { palette, type ColorScheme } from '@/core';
import { storage } from '@/lib/storage';
import { ThemeContext, type ThemeContextValue, type ThemePreference } from './theme-context';

const STORAGE_KEY = 'hbplus-theme';

/**
 * Light / dark / system theme on every platform. The choice is saved with the
 * platform storage (Keychain/Keystore on mobile, localStorage on web).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    storage
      .getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') setPreferenceState(saved);
      })
      .catch(() => undefined);
  }, []);

  const scheme: ColorScheme =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    void storage.setItem(STORAGE_KEY, next);
  }, []);

  // Web: keep the page behind the app (overscroll, browser UI) in the same colours.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.style.colorScheme = scheme;
    document.body.style.backgroundColor = palette[scheme].background;
  }, [scheme]);

  const toggle = useCallback(() => {
    setPreference(scheme === 'dark' ? 'light' : 'dark');
  }, [scheme, setPreference]);

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, scheme, colors: palette[scheme], setPreference, toggle }),
    [preference, scheme, setPreference, toggle],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}
