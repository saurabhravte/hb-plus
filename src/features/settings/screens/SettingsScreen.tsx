import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { formatDate, validateProfile } from '@/core';
import { useToast } from '@/components/feedback/toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { ProfileForm } from '@/features/profile/ProfileForm';
import { updateMyProfile } from '@/features/profile/profile.service';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { ThemePicker } from '@/theme/ThemeControls';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        gap: 12,
      }}
    >
      <Text size="sm" tone="muted">
        {label}
      </Text>
      {children}
    </View>
  );
}

export function SettingsScreen() {
  const { profile, setProfile, signOut, isSigningOut } = useAuth();
  const { departments } = useLiveData();
  const toast = useToast();
  const { isWide } = useResponsiveLayout();
  const [form, setForm] = useState({
    fullName: profile?.full_name ?? '',
    departmentId: profile?.department_id ?? null,
  });
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  if (!profile) return null;
  const dirty =
    form.fullName !== (profile.full_name ?? '') || form.departmentId !== profile.department_id;

  const save = async () => {
    const found = validateProfile(form);
    setError(found.fullName);
    if (found.fullName) return;
    setSaving(true);
    try {
      setProfile(
        await updateMyProfile(profile.id, {
          full_name: form.fullName.trim(),
          department_id: form.departmentId,
        }),
      );
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardScreen title="Settings" subtitle="Profile, appearance and account" back ungated>
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12, alignItems: 'flex-start' }}>
        <View style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', gap: 12 }}>
          <Card>
            <CardHeader title="Profile" description="How teammates see you." />
            <ProfileForm value={form} error={error} departments={departments} onChange={setForm} />
            <Button
              label="Save changes"
              loading={saving}
              disabled={!dirty}
              onPress={() => void save()}
              style={{ alignSelf: 'flex-start' }}
            />
          </Card>
          <Card>
            <CardHeader title="Appearance" description="Light, dark, or follow your device." />
            <ThemePicker />
          </Card>
        </View>
        <View style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%' }}>
          <Card style={{ gap: 0 }}>
            <CardHeader title="Account" />
            <Row label="Email">
              <Text size="sm" weight="semibold" numberOfLines={1} style={{ flexShrink: 1 }}>
                {profile.email}
              </Text>
            </Row>
            <Separator />
            <Row label="Role">
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {profile.is_demo && <Badge label="Demo" variant="outline" />}
                <Badge
                  label={profile.role === 'admin' ? 'Admin' : 'User'}
                  variant={profile.role === 'admin' ? 'soft' : 'secondary'}
                />
              </View>
            </Row>
            <Separator />
            <Row label="Member since">
              <Text size="sm" weight="semibold">
                {formatDate(profile.created_at)}
              </Text>
            </Row>
            <Button
              variant="outline"
              icon="log-out-outline"
              label="Log out"
              loading={isSigningOut}
              onPress={() => void signOut()}
              style={{ marginTop: 12, alignSelf: 'flex-start' }}
            />
          </Card>
        </View>
      </View>
    </DashboardScreen>
  );
}
