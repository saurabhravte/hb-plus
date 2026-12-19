import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import {
  ROLE_LABEL,
  displayName,
  filterMembers,
  formatNumber,
  formatRelative,
  isAdmin,
  providerLabel,
  type AppRole,
  type Profile,
  type RoleFilter,
} from '@/core';
import { EmptyState } from '@/components/feedback/ErrorState';
import { useToast } from '@/components/feedback/toast';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Segmented } from '@/components/ui/Segmented';
import { Separator } from '@/components/ui/Skeleton';
import { Cell, Table, type Column } from '@/components/ui/Table';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { setUserRole } from '@/features/profile/profile.service';
import { useNow } from '@/hooks/useNow';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

const FILTERS: { value: RoleFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'admin', label: 'Admins' },
  { value: 'user', label: 'Users' },
];

/** Admin only: guarded here (UI) and by RLS + set_user_role() (data). */
export function UsersScreen() {
  const { profile } = useAuth();
  if (!isAdmin(profile)) return <Redirect href="/dashboard" />;
  return <Users />;
}

function RoleButton({
  member,
  meId,
  busyId,
  onChange,
}: {
  member: Profile;
  meId?: string;
  busyId: string | null;
  onChange: (member: Profile, role: AppRole) => void;
}) {
  const next: AppRole = member.role === 'admin' ? 'user' : 'admin';
  const locked = member.id === meId || member.is_demo;
  return (
    <Button
      variant="outline"
      size="sm"
      label={member.is_demo ? 'Demo (fixed)' : member.id === meId ? 'You' : `Make ${next}`}
      loading={busyId === member.id}
      disabled={locked || busyId !== null}
      onPress={() => onChange(member, next)}
    />
  );
}

const roleBadge = (m: Profile) => (
  <Badge label={ROLE_LABEL[m.role]} variant={m.role === 'admin' ? 'soft' : 'secondary'} />
);

function Users() {
  const { profile: me } = useAuth();
  const { members } = useLiveData();
  const toast = useToast();
  const { isWide } = useResponsiveLayout();
  const now = useNow(30_000);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<RoleFilter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = useMemo(() => filterMembers(members, query, role), [members, query, role]);
  const admins = members.filter((m) => m.role === 'admin').length;
  const lastSeen = (m: Profile) =>
    m.last_sign_in_at ? formatRelative(m.last_sign_in_at, now) : 'Never';

  // The list itself updates through Realtime when the role change lands.
  const changeRole = async (member: Profile, next: AppRole) => {
    setBusyId(member.id);
    try {
      const updated = await setUserRole(member.id, next);
      toast.success(
        'Role updated',
        `${displayName(updated)} is now ${next === 'admin' ? 'an admin' : 'a user'}.`,
      );
    } catch (err) {
      toast.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const columns: Column<Profile>[] = [
    {
      key: 'member',
      title: 'Member',
      flex: 2.2,
      render: (m) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <Avatar uri={m.avatar_url} name={displayName(m)} size={30} />
          <View style={{ flexShrink: 1 }}>
            <Cell weight="semibold">
              {displayName(m)}
              {m.id === me?.id ? ' (you)' : ''}
            </Cell>
            <Text size="xs" tone="muted" numberOfLines={1}>
              {m.email}
            </Text>
          </View>
        </View>
      ),
    },
    {
      key: 'provider',
      title: 'Signs in with',
      flex: 1,
      render: (m) => <Cell>{providerLabel(m.provider)}</Cell>,
    },
    { key: 'role', title: 'Role', flex: 0.8, render: roleBadge },
    {
      key: 'count',
      title: 'Sign-ins',
      flex: 0.8,
      render: (m) => <Cell>{formatNumber(m.sign_in_count)}</Cell>,
    },
    {
      key: 'seen',
      title: 'Last sign-in',
      flex: 1,
      render: (m) => <Cell tone="muted">{lastSeen(m)}</Cell>,
    },
    {
      key: 'action',
      title: '',
      flex: 1.1,
      align: 'right',
      render: (m) => (
        <RoleButton
          member={m}
          meId={me?.id}
          busyId={busyId}
          onChange={(x, r) => void changeRole(x, r)}
        />
      ),
    },
  ];

  return (
    <DashboardScreen
      title="Users"
      subtitle={`${formatNumber(members.length)} members · ${formatNumber(admins)} admin${admins === 1 ? '' : 's'}`}
    >
      <View
        style={{
          flexDirection: isWide ? 'row' : 'column',
          gap: 12,
          alignItems: isWide ? 'flex-end' : 'stretch',
        }}
      >
        <View style={{ flex: isWide ? 1 : undefined }}>
          <Input
            label="Search"
            icon="search-outline"
            value={query}
            onChangeText={setQuery}
            placeholder="Name or email"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <Segmented label="Filter by role" value={role} options={FILTERS} onChange={setRole} />
      </View>

      <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title={members.length === 0 ? 'No members yet' : 'No matches'}
            description={
              members.length === 0
                ? 'People appear here after their first sign-in.'
                : 'Try another name, email or role.'
            }
          />
        ) : isWide ? (
          <Table columns={columns} rows={rows} rowKey={(m) => m.id} minWidth={760} />
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {rows.map((member, index) => (
              <View key={member.id}>
                {index > 0 && <Separator />}
                <View style={{ gap: 10, paddingVertical: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Avatar uri={member.avatar_url} name={displayName(member)} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text size="sm" weight="semibold" numberOfLines={1}>
                        {displayName(member)}
                        {member.id === me?.id ? ' (you)' : ''}
                      </Text>
                      <Text size="xs" tone="muted" numberOfLines={1}>
                        {member.email}
                      </Text>
                      <Text size="xs" tone="muted" numberOfLines={1}>
                        {providerLabel(member.provider)} · {formatNumber(member.sign_in_count)}{' '}
                        sign-ins · {lastSeen(member)}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    {roleBadge(member)}
                    <RoleButton
                      member={member}
                      meId={me?.id}
                      busyId={busyId}
                      onChange={(x, r) => void changeRole(x, r)}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>
    </DashboardScreen>
  );
}
