import { Pressable, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { isAdmin, navItemsFor } from '@/core';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { NAV_ICONS } from '@/features/dashboard/nav-icons';

/** iOS/Android: the web sidebar's Workspace + Account sections, as a list. */
export function MoreScreen() {
  const { profile, signOut, isSigningOut } = useAuth();
  const items = navItemsFor(isAdmin(profile)).filter((item) => item.section !== 'main');

  return (
    <DashboardScreen title="More" subtitle="Workspace and account" ungated>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar uri={profile?.avatar_url} name={profile?.full_name ?? profile?.email} size={44} />
        <View style={{ flex: 1 }}>
          <Text weight="semibold" numberOfLines={1}>
            {profile?.full_name ?? profile?.email}
          </Text>
          <Text size="sm" tone="muted" numberOfLines={1}>
            {profile?.email}
          </Text>
        </View>
        <Badge
          label={profile?.role === 'admin' ? 'Admin' : 'User'}
          variant={isAdmin(profile) ? 'soft' : 'secondary'}
        />
      </Card>

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {items.map((item, index) => (
          <View key={item.id}>
            {index > 0 && <Separator />}
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push(item.path as Href)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingVertical: 14,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Icon name={NAV_ICONS[item.id].outline} size={20} />
              <View style={{ flex: 1 }}>
                <Text weight="semibold">{item.label}</Text>
                <Text size="xs" tone="muted">
                  {item.description}
                </Text>
              </View>
              <Icon name="chevron-forward" size={18} tone="muted" />
            </Pressable>
          </View>
        ))}
      </Card>

      <Button
        variant="outline"
        icon="log-out-outline"
        label="Log out"
        loading={isSigningOut}
        onPress={() => void signOut()}
      />
    </DashboardScreen>
  );
}
