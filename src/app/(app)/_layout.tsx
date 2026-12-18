import { Tabs } from 'expo-router';
import { fontFamily, NAV_ITEMS } from '@/core';
import { Icon } from '@/components/ui/Icon';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { NAV_ICONS } from '@/features/dashboard/nav-icons';
import { LiveDataProvider } from '@/features/dashboard/state/LiveDataProvider';
import { useTheme } from '@/theme/theme-context';

/** React Navigation hands tab icons a ColorValue; Ionicons wants a string. */
const asColor = (value: unknown) => (typeof value === 'string' ? value : undefined);

/**
 * iOS/Android signed-in area: bottom tabs for the Store section, "More" for
 * the rest (those screens are routes without a tab). Web uses _layout.web.tsx.
 */
export default function AppLayout() {
  const { colors } = useTheme();
  return (
    <RequireAuth>
      <LiveDataProvider>
        <Tabs
          backBehavior="history"
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.mutedForeground,
            tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
            tabBarLabelStyle: { fontFamily: fontFamily.semibold, fontSize: 11 },
            sceneStyle: { backgroundColor: colors.background },
          }}
        >
          {NAV_ITEMS.map((item) => (
            <Tabs.Screen
              key={item.id}
              name={item.path.slice(1)}
              options={{
                title: item.label,
                href: item.tab ? undefined : null, // non-tab screens are opened from More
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
          <Tabs.Screen
            name="more"
            options={{
              title: 'More',
              tabBarIcon: ({ color, focused }) => (
                <Icon
                  name={
                    focused ? 'ellipsis-horizontal-circle' : 'ellipsis-horizontal-circle-outline'
                  }
                  size={22}
                  color={asColor(color)}
                />
              ),
            }}
          />
        </Tabs>
      </LiveDataProvider>
    </RequireAuth>
  );
}
