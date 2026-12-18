import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type PressableStateCallbackType,
} from 'react-native';
import { router, usePathname, type Href } from 'expo-router';
import { NAV_SECTION_LABEL, isAdmin, navItemsFor, radius, type NavSection } from '@/core';
import { Logo } from '@/components/layout/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { env } from '@/config/env';
import { useAuth } from '@/features/auth/useAuth';
import { NAV_ICONS } from '@/features/dashboard/nav-icons';
import { useTheme } from '@/theme/theme-context';

const SECTIONS: NavSection[] = ['main', 'workspace', 'account'];

/** Web sidebar: workspace, every section from the shared nav map, user card. */
export function Sidebar({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const { colors } = useTheme();
  const { profile, signOut, isSigningOut } = useAuth();
  const pathname = usePathname();
  const items = navItemsFor(isAdmin(profile));

  return (
    <View
      style={[styles.root, { backgroundColor: colors.background, borderRightColor: colors.border }]}
    >
      <View style={styles.top}>
        <Logo />
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            icon="close"
            accessibilityLabel="Close menu"
            onPress={onClose}
          />
        )}
      </View>

      <View
        style={[styles.workspace, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={[styles.workspaceMark, { backgroundColor: colors.secondary }]}>
          <Text size="xs" weight="bold">
            HB
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text size="sm" weight="semibold" numberOfLines={1}>
            HBPLUS Store
          </Text>
          <Text size="xs" tone="muted" numberOfLines={1}>
            {env.allowedDomains.join(', ')}
          </Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18 }}>
        {SECTIONS.map((section) => {
          const sectionItems = items.filter((item) => item.section === section);
          if (sectionItems.length === 0) return null;
          return (
            <View key={section} style={{ gap: 2 }} accessibilityRole="menu">
              <Text size="xs" weight="semibold" tone="muted" style={styles.sectionLabel}>
                {NAV_SECTION_LABEL[section].toUpperCase()}
              </Text>
              {sectionItems.map((item) => {
                const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="link"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      router.navigate(item.path as Href);
                      onNavigate?.();
                    }}
                    style={({ hovered }: PressableStateCallbackType & { hovered?: boolean }) => [
                      styles.item,
                      active && { backgroundColor: colors.card, borderColor: colors.border },
                      !active && hovered && { backgroundColor: colors.secondary },
                    ]}
                  >
                    <Icon
                      name={active ? NAV_ICONS[item.id].filled : NAV_ICONS[item.id].outline}
                      size={18}
                      tone={active ? 'primary' : 'muted'}
                    />
                    <Text
                      size="sm"
                      weight={active ? 'semibold' : 'medium'}
                      tone={active ? 'default' : 'muted'}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.user, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar uri={profile?.avatar_url} name={profile?.full_name ?? profile?.email} size={34} />
          <View style={{ flex: 1 }}>
            <Text size="sm" weight="semibold" numberOfLines={1}>
              {profile?.full_name ?? profile?.email}
            </Text>
            <Text size="xs" tone="muted" numberOfLines={1}>
              {profile?.email}
            </Text>
          </View>
          <Badge
            label={isAdmin(profile) ? 'Admin' : 'User'}
            variant={isAdmin(profile) ? 'soft' : 'secondary'}
          />
        </View>
        <Button
          variant="ghost"
          size="sm"
          icon="log-out-outline"
          label={isSigningOut ? 'Logging out…' : 'Log out'}
          disabled={isSigningOut}
          onPress={() => void signOut()}
          style={{ justifyContent: 'flex-start' }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 14, paddingVertical: 18, gap: 18, borderRightWidth: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  workspace: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  workspaceMark: {
    width: 30,
    height: 30,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: { paddingHorizontal: 10, paddingBottom: 6, letterSpacing: 0.6, fontSize: 11 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  user: { padding: 10, gap: 6, borderWidth: 1, borderRadius: radius.lg },
});
