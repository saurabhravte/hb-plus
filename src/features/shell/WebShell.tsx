import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useTheme } from '@/theme/theme-context';
import { ShellContext } from './shell-context';
import { Sidebar } from './Sidebar';

const SIDEBAR_WIDTH = 256;

/**
 * Web layout: a fixed sidebar on desktop widths, a slide-in drawer (opened
 * from the page header) on narrow windows and phone browsers.
 */
export function WebShell({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const { isDesktopWeb } = useResponsiveLayout();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname, isDesktopWeb]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const shell = useMemo(
    () => ({ openMenu: isDesktopWeb ? null : () => setOpen(true) }),
    [isDesktopWeb],
  );

  return (
    <ShellContext.Provider value={shell}>
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {isDesktopWeb && (
          <View style={{ width: SIDEBAR_WIDTH }}>
            <Sidebar />
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>

        {!isDesktopWeb && open && (
          <View style={StyleSheet.absoluteFill}>
            <Pressable
              accessibilityLabel="Close menu"
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
              onPress={() => setOpen(false)}
            />
            <View style={[styles.drawer, { width: Math.min(SIDEBAR_WIDTH + 32, 320) }]}>
              <Sidebar onClose={() => setOpen(false)} />
            </View>
          </View>
        )}
      </View>
    </ShellContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});
