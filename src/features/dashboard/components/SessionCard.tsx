import { Platform, View } from 'react-native';
import { formatDuration, providerLabel, radius, sessionTimeLeft } from '@/core';
import { Card, CardHeader } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { useNow } from '@/hooks/useNow';
import { useTheme } from '@/theme/theme-context';

function Item({ icon, title, detail }: { icon: IconName; title: string; detail: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: radius.md,
          backgroundColor: colors.muted,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={16} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text size="sm" weight="semibold">
          {title}
        </Text>
        <Text size="xs" tone="muted">
          {detail}
        </Text>
      </View>
    </View>
  );
}

const STORAGE_DETAIL =
  Platform.OS === 'web'
    ? 'Kept in this browser, protected by a strict Content Security Policy.'
    : 'Kept in the encrypted Keychain (iOS) / Keystore (Android).';

/** How this session is protected, from the live session object. */
export function SessionCard() {
  const { session, profile } = useAuth();
  const now = useNow(30_000);
  const left = sessionTimeLeft(session?.expires_at, now);

  return (
    <Card style={{ flexGrow: 1 }}>
      <CardHeader title="Session & security" description="How your sign-in is protected." />
      <Item
        icon="key-outline"
        title={`Signed in with ${providerLabel(profile?.provider)}`}
        detail="OAuth 2.0 with PKCE: the one-time code is useless without this device's secret."
      />
      <Item icon="lock-closed-outline" title="Tokens stored securely" detail={STORAGE_DETAIL} />
      <Item
        icon="refresh-outline"
        title={
          left.expired
            ? 'Renewing access token…'
            : `Access token renews in ${formatDuration(left.minutes)}`
        }
        detail="Short-lived tokens refresh automatically while you use the app."
      />
      <Item
        icon="server-outline"
        title="Checked by the database too"
        detail="Row Level Security re-checks your domain and role on every request."
      />
    </Card>
  );
}
