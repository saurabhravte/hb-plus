import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import {
  ROLE_LABEL,
  formatDateTime,
  formatNumber,
  formatDate,
  providerLabel,
  validateFullName,
} from '@/core';
import { useToast } from '@/components/feedback/toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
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
      {typeof children === 'string' ? (
        <Text size="sm" weight="semibold" numberOfLines={1} style={{ flexShrink: 1 }}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

export function SettingsScreen() {
  const { profile, setProfile, signOut, isSigningOut } = useAuth();
  const toast = useToast();
  const { isWide } = useResponsiveLayout();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Keep the field in step with live profile updates (e.g. saved on another device).
  const savedName = profile?.full_name ?? '';
  useEffect(() => setFullName(savedName), [savedName]);

  if (!profile) return null;
  const dirty = fullName.trim() !== savedName;

  const save = async () => {
    const problem = validateFullName(fullName);
    setError(problem);
    if (problem) return;
    setSaving(true);
    try {
      setProfile(await updateMyProfile(profile.id, { full_name: fullName.trim() }));
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardScreen title="Settings" subtitle="Profile, appearance and account" ungated>
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12, alignItems: 'flex-start' }}>
        <View style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', gap: 12 }}>
          <Card>
            <CardHeader
              title="Profile"
              description="Your name comes from Google. Change how it shows here."
            />
            <Input
              label="Full name"
              value={fullName}
              autoComplete="name"
              textContentType="name"
              error={error}
              onChangeText={setFullName}
              onSubmitEditing={() => void save()}
            />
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
            <Row label="Email">{profile.email}</Row>
            <Separator />
            <Row label="Role">
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {profile.is_demo && <Badge label="Demo" variant="muted" />}
                <Badge
                  label={ROLE_LABEL[profile.role]}
                  variant={profile.role === 'admin' ? 'soft' : 'secondary'}
                />
              </View>
            </Row>
            <Separator />
            <Row label="Signs in with">{providerLabel(profile.provider)}</Row>
            <Separator />
            <Row label="Sign-ins">{formatNumber(profile.sign_in_count)}</Row>
            <Separator />
            <Row label="Last sign-in">{formatDateTime(profile.last_sign_in_at)}</Row>
            <Separator />
            <Row label="Member since">{formatDate(profile.created_at)}</Row>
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
