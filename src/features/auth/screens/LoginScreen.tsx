import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { radius } from '@/core';
import { Logo } from '@/components/layout/Logo';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { Text } from '@/components/ui/Text';
import { env } from '@/config/env';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { ThemeToggle } from '@/theme/ThemeControls';
import { useTheme } from '@/theme/theme-context';
import { useAuth } from '../useAuth';

export function LoginScreen() {
  const { signInWithGoogle, signInWithEmail, pending, error } = useAuth();
  const { colors } = useTheme();
  const { insets, gutter } = useResponsiveLayout();
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const domains = env.allowedDomains.map((d) => `@${d}`).join(', ');

  const header = (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        paddingLeft: insets.left + gutter,
        paddingRight: insets.right + gutter,
      }}
    >
      {Platform.OS === 'web' ? (
        <Button
          variant="ghost"
          size="sm"
          icon="arrow-back"
          label="Home"
          onPress={() => router.navigate('/')}
        />
      ) : (
        <View />
      )}
      <ThemeToggle />
    </View>
  );

  return (
    <Screen header={header} centered>
      <View style={{ width: '100%', maxWidth: 400, alignSelf: 'center', gap: 20 }}>
        <View style={{ alignItems: 'center', gap: 16 }}>
          <Logo size={44} showName={false} />
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Text size="2xl" weight="bold">
              Sign in to HBPLUS
            </Text>
            <Text size="sm" tone="muted" style={{ textAlign: 'center' }}>
              Use your official Google account to continue.
            </Text>
          </View>
        </View>

        <Card>
          {error && (
            <View
              accessibilityRole="alert"
              style={{
                flexDirection: 'row',
                gap: 10,
                padding: 12,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.muted,
              }}
            >
              <Icon name="alert-circle-outline" size={20} />
              <View style={{ flex: 1 }}>
                <Text size="sm" weight="semibold">
                  {error.title}
                </Text>
                <Text size="sm" tone="muted">
                  {error.message}
                </Text>
              </View>
            </View>
          )}

          <Button
            size="lg"
            icon="log-in-outline"
            label={pending === 'google' ? 'Waiting for Google…' : 'Login with Google'}
            loading={pending === 'google'}
            disabled={pending !== null}
            onPress={() => void signInWithGoogle()}
          />

          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Icon name="shield-checkmark-outline" size={14} tone="primary" />
            <Text size="xs" tone="muted">
              Only {domains} accounts can access this app.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowEmail((v) => !v)}
              hitSlop={8}
            >
              <Text size="xs" weight="semibold" tone="muted">
                {showEmail ? 'Hide email sign-in' : 'Sign in with email'}
              </Text>
            </Pressable>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>

          {showEmail && (
            <View style={{ gap: 12 }}>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder={`name${domains.split(',')[0]}`}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="username"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                onSubmitEditing={() => void signInWithEmail(email, password)}
              />
              <Button
                variant="secondary"
                label="Sign in"
                loading={pending === 'email'}
                disabled={pending !== null || !email || !password}
                onPress={() => void signInWithEmail(email, password)}
              />
              <Text size="xs" tone="muted" style={{ textAlign: 'center' }}>
                For the demo accounts listed in the README.
              </Text>
            </View>
          )}
        </Card>
      </View>
    </Screen>
  );
}
