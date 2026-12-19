import type { ReactNode } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import {
  ROLE_LABEL,
  displayName,
  formatDate,
  formatRelative,
  getEmailDomain,
  providerLabel,
} from '@/core';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { useNow } from '@/hooks/useNow';

function Detail({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 }}>
      <Icon name={icon} size={16} tone="muted" />
      <Text size="sm" tone="muted" style={{ flex: 1 }}>
        {label}
      </Text>
      <Text size="sm" weight="semibold" numberOfLines={1} style={{ flexShrink: 1 }}>
        {children}
      </Text>
    </View>
  );
}

/** The signed-in user, exactly as stored in `profiles` (name and picture come from Google). */
export function ProfileCard() {
  const { profile, signOut, isSigningOut } = useAuth();
  const now = useNow(30_000);
  if (!profile) return null;

  return (
    <Card style={{ flexGrow: 1, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar uri={profile.avatar_url} name={displayName(profile)} size={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text size="lg" weight="bold" numberOfLines={1}>
            {displayName(profile)}
          </Text>
          <Text size="sm" tone="muted" numberOfLines={1}>
            {profile.email}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
            <Badge
              label={ROLE_LABEL[profile.role]}
              variant={profile.role === 'admin' ? 'soft' : 'secondary'}
            />
            <Badge label={providerLabel(profile.provider)} variant="outline" />
            {profile.is_demo && <Badge label="Demo" variant="muted" />}
          </View>
        </View>
      </View>

      <View>
        <Detail icon="shield-checkmark-outline" label="Domain">
          @{getEmailDomain(profile.email)} verified
        </Detail>
        <Separator />
        <Detail icon="time-outline" label="Last sign-in">
          {profile.last_sign_in_at ? formatRelative(profile.last_sign_in_at, now) : '—'}
        </Detail>
        <Separator />
        <Detail icon="calendar-outline" label="Member since">
          {formatDate(profile.created_at)}
        </Detail>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Button
          variant="outline"
          size="sm"
          icon="create-outline"
          label="Edit profile"
          onPress={() => router.navigate('/settings')}
        />
        <Button
          variant="ghost"
          size="sm"
          icon="log-out-outline"
          label="Log out"
          loading={isSigningOut}
          onPress={() => void signOut()}
        />
      </View>
    </Card>
  );
}
