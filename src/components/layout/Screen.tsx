import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useTheme } from '@/theme/theme-context';

interface ScreenProps {
  children: ReactNode;
  /** Fixed content above the scroll area (inside the top safe area). */
  header?: ReactNode;
  /** Bottom tabs already reserve the home-indicator area. */
  insideTabs?: boolean;
  /** Vertically centre short content (login, session problems). */
  centered?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/**
 * Base for every screen. Uses useSafeAreaInsets (via useResponsiveLayout) to
 * pad around the notch, status bar, home indicator and landscape cut-outs,
 * and caps the content width on tablets.
 */
export function Screen({
  children,
  header,
  insideTabs = false,
  centered = false,
  refreshing,
  onRefresh,
}: ScreenProps) {
  const { colors } = useTheme();
  const { insets, gutter, contentMaxWidth } = useResponsiveLayout();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      {header}
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: centered ? 'center' : 'flex-start',
          paddingTop: 8,
          paddingBottom: (insideTabs ? 0 : insets.bottom) + 24,
          paddingLeft: insets.left + gutter,
          paddingRight: insets.right + gutter,
        }}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          ) : undefined
        }
      >
        <View style={{ width: '100%', maxWidth: contentMaxWidth, alignSelf: 'center', gap: 16 }}>
          {children}
        </View>
      </ScrollView>
    </View>
  );
}
