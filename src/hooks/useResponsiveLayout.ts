import { Platform, useWindowDimensions } from 'react-native';
import { breakpoints } from '@/core';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';

export interface ResponsiveLayout {
  insets: EdgeInsets;
  /** Window size minus notch, status bar, home indicator and side cut-outs. */
  safeWidth: number;
  safeHeight: number;
  isLandscape: boolean;
  isTablet: boolean;
  isCompact: boolean;
  /** Wide enough for tables and multi-column grids (tablets, desktop browsers). */
  isWide: boolean;
  /** Web with a desktop-width window: fixed sidebar instead of a drawer. */
  isDesktopWeb: boolean;
  /** Horizontal padding for screen content. */
  gutter: number;
  /** Max width for the main content column (centred on tablets). */
  contentMaxWidth: number;
}

/**
 * Combines useSafeAreaInsets with the window size, so every screen sizes
 * itself from the area that is actually visible and tappable, on phones,
 * tablets and browsers alike.
 */
export function useResponsiveLayout(): ResponsiveLayout {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const safeWidth = width - insets.left - insets.right;
  const safeHeight = height - insets.top - insets.bottom;
  const isTablet = Math.min(width, height) >= 600;
  const isCompact = safeWidth < 360;
  const isWide = safeWidth >= breakpoints.tablet;
  const isDesktopWeb = Platform.OS === 'web' && width >= breakpoints.desktop;

  return {
    insets,
    safeWidth,
    safeHeight,
    isLandscape: width > height,
    isTablet,
    isCompact,
    isWide,
    isDesktopWeb,
    gutter: isCompact ? 16 : isWide ? 32 : 20,
    // Dashboards use the width on big screens; forms and lists stay readable.
    contentMaxWidth: isWide ? 1200 : 560,
  };
}
