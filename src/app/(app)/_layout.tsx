import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fontFamily, isAdmin, NAV_ITEMS } from '@/core';
import { Icon } from '@/components/ui/Icon';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { useAuth } from '@/features/auth/useAuth';
import { NAV_ICONS } from '@/features/dashboard/nav-icons';
import { LiveDataProvider } from '@/features/dashboard/state/LiveDataProvider';
import { useTheme } from '@/theme/theme-context';

/** React Navigation hands tab icons a ColorValue; Ionicons wants a string. */
const asColor = (value: unknown) => (typeof value === 'string' ? value : undefined);

function AppTabs() {
  const { colors } = useTheme();
  const { profile } = useAuth();
  const insets = useSafeAreaInsets();
  const admin = isAdmin(profile);
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingTop: 4,
          paddingBottom: insets.bottom + 4,
        },
        tabBarLabelStyle: { fontFamily: fontFamily.semibold, fontSize: 11, lineHeight: 14 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {NAV_ITEMS.map((item) => (
        <Tabs.Screen
          key={item.id}
          name={item.path.slice(1)}
          options={{
            title: item.label,
            href: item.adminOnly && !admin ? null : undefined, // Users tab: admins only
            tabBarIcon: ({ color, focused }) => (
              <Icon
                name={focused ? NAV_ICONS[item.id].filled : NAV_ICONS[item.id].outline}
                size={22}
                color={asColor(color)}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

/** iOS/Android signed-in area: bottom tabs. Web uses _layout.web.tsx (sidebar). */
export default function AppLayout() {
  return (
    <RequireAuth>
      <LiveDataProvider>
        <AppTabs />
      </LiveDataProvider>
    </RequireAuth>
  );
}
