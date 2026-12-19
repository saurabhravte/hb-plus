import { View } from 'react-native';
import { displayName, formatRelative, formatTime, providerLabel, type SignInEvent } from '@/core';
import { EmptyState } from '@/components/feedback/ErrorState';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { useNow } from '@/hooks/useNow';

/** Latest real sign-ins: the user's own, or everyone's for admins (RLS decides). */
export function RecentSignIns({ events, team }: { events: readonly SignInEvent[]; team: boolean }) {
  const { profile } = useAuth();
  const now = useNow(30_000);

  return (
    <Card style={{ flexGrow: 1, gap: 8 }}>
      <CardHeader
        title={team ? 'Recent sign-ins' : 'Your recent sign-ins'}
        description={team ? 'Everyone in the workspace. Updates live.' : 'Each time you signed in.'}
      />
      {events.length === 0 ? (
        <EmptyState
          icon="log-in-outline"
          title="No sign-ins yet"
          description="They appear here the moment someone signs in."
        />
      ) : (
        events.map((event, index) => {
          const who = event.profile ?? profile;
          const isMe = event.user_id === profile?.id;
          return (
            <View key={event.id}>
              {index > 0 && <Separator />}
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}
              >
                <Avatar uri={who?.avatar_url} name={who ? displayName(who) : '?'} size={32} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text size="sm" weight="semibold" numberOfLines={1}>
                    {team && who ? displayName(who) : 'You'}
                    {team && isMe ? ' (you)' : ''}
                  </Text>
                  <Text size="xs" tone="muted" numberOfLines={1}>
                    {formatRelative(event.created_at, now)} · {formatTime(event.created_at)}
                  </Text>
                </View>
                <Badge label={providerLabel(event.provider)} variant="outline" />
              </View>
            </View>
          );
        })
      )}
    </Card>
  );
}
