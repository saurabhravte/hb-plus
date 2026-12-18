import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { formatDate, isAdmin, type AppRole, type Profile } from '@/core';
import { ErrorState } from '@/components/feedback/ErrorState';
import { useToast } from '@/components/feedback/toast';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Separator, Skeleton } from '@/components/ui/Skeleton';
import { Cell, Table, type Column } from '@/components/ui/Table';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { listProfiles, setUserRole, subscribeToProfiles } from '@/features/profile/profile.service';
import { useAsync } from '@/hooks/useAsync';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

/** Admin only: guarded here (UI) and by RLS (data). Updates live. */
export function TeamScreen() {
  const { profile: me } = useAuth();
  if (!isAdmin(me)) return <Redirect href="/dashboard" />;
  return <Team />;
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
      label={member.is_demo ? 'Demo (fixed)' : `Make ${next}`}
      loading={busyId === member.id}
      disabled={locked || busyId !== null}
      onPress={() => onChange(member, next)}
    />
  );
}

function Team() {
  const { profile: me } = useAuth();
  const { departments } = useLiveData();
  const toast = useToast();
  const { isWide } = useResponsiveLayout();
  const { data, error, loading, reload } = useAsync(listProfiles, [], { screen: 'team' });
  const [members, setMembers] = useState<Profile[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (data) setMembers(data);
  }, [data]);
  useEffect(() => subscribeToProfiles(reload), [reload]); // live role/name changes

  const department = (id: number | null) => departments.find((d) => d.id === id)?.name ?? '—';

  const changeRole = async (member: Profile, role: AppRole) => {
    setBusyId(member.id);
    try {
      const updated = await setUserRole(member.id, role);
      setMembers((list) => list.map((m) => (m.id === updated.id ? updated : m)));
      toast.success(
        'Role updated',
        `${updated.full_name ?? updated.email} is now ${role === 'admin' ? 'an admin' : 'a user'}.`,
      );
    } catch (err) {
      toast.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const roleBadge = (m: Profile) => (
    <Badge
      label={m.role === 'admin' ? 'Admin' : 'User'}
      variant={m.role === 'admin' ? 'soft' : 'secondary'}
    />
  );

  const columns: Column<Profile>[] = [
    {
      key: 'member',
      title: 'Member',
      flex: 2,
      render: (m) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar uri={m.avatar_url} name={m.full_name ?? m.email} size={30} />
          <View>
            <Cell weight="semibold">
              {m.full_name ?? m.email}
              {m.id === me?.id ? ' (you)' : ''}
            </Cell>
            <Text size="xs" tone="muted">
              {m.email}
            </Text>
          </View>
        </View>
      ),
    },
    {
      key: 'team',
      title: 'Team',
      flex: 1,
      render: (m) => <Cell>{department(m.department_id)}</Cell>,
    },
    { key: 'role', title: 'Role', flex: 0.8, render: roleBadge },
    {
      key: 'seen',
      title: 'Last sign-in',
      flex: 1,
      render: (m) => <Cell tone="muted">{formatDate(m.last_sign_in_at)}</Cell>,
    },
    {
      key: 'action',
      title: '',
      flex: 1,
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
      title="Team"
      subtitle="Everyone who has signed in. Changes appear live."
      back
      ungated
    >
      {error ? (
        <Card>
          <ErrorState error={error} onRetry={reload} />
        </Card>
      ) : loading && members.length === 0 ? (
        <Skeleton style={{ height: 240 }} />
      ) : (
        <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
          {isWide ? (
            <Table columns={columns} rows={members} rowKey={(m) => m.id} />
          ) : (
            <View style={{ paddingHorizontal: 16 }}>
              {members.map((member, index) => (
                <View key={member.id}>
                  {index > 0 && <Separator />}
                  <View style={{ gap: 10, paddingVertical: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <Avatar uri={member.avatar_url} name={member.full_name ?? member.email} />
                      <View style={{ flex: 1 }}>
                        <Text size="sm" weight="semibold" numberOfLines={1}>
                          {member.full_name ?? member.email}
                          {member.id === me?.id ? ' (you)' : ''}
                        </Text>
                        <Text size="xs" tone="muted" numberOfLines={1}>
                          {department(member.department_id)} · last sign-in{' '}
                          {formatDate(member.last_sign_in_at)}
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
      )}
    </DashboardScreen>
  );
}
