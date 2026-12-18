import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { radius } from '@/core';
import { FullScreenLoader } from '@/components/feedback/FullScreenLoader';
import { Logo } from '@/components/layout/Logo';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { useTheme } from '@/theme/theme-context';
import { hasSeenWelcome, markWelcomeSeen } from './welcome-storage';

const HIGHLIGHTS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'pulse-outline',
    title: 'Live store numbers',
    text: 'Orders and revenue update the moment they change.',
  },
  {
    icon: 'people-outline',
    title: 'Built for the team',
    text: 'Admins manage roles; everyone sees what they need.',
  },
  {
    icon: 'shield-checkmark-outline',
    title: 'Company accounts only',
    text: 'Sign in with your official Google account.',
  },
];

/**
 * iOS/Android only: one welcome screen on first launch, then straight to
 * login next time. (Web shows the landing page instead.)
 */
export function WelcomeScreen() {
  const { status } = useAuth();
  const { colors } = useTheme();
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    hasSeenWelcome()
      .then(setSeen)
      .catch(() => setSeen(false));
  }, []);

  if (status === 'authenticated') return <Redirect href="/dashboard" />;
  if (seen === null || status === 'loading') return <FullScreenLoader />;
  if (seen) return <Redirect href="/login" />;

  const start = async () => {
    await markWelcomeSeen();
    router.replace('/login');
  };

  return (
    <Screen centered>
      <View style={{ gap: 28 }}>
        <Logo size={40} />
        <View style={{ gap: 10 }}>
          <Text size="4xl" weight="extrabold" style={{ letterSpacing: -1, lineHeight: 42 }}>
            Your store,{'\n'}at a glance.
          </Text>
          <Text tone="muted">One calm place for orders, customers and trends, in your pocket.</Text>
        </View>
        <View style={{ gap: 10 }}>
          {HIGHLIGHTS.map((item) => (
            <View
              key={item.title}
              style={{
                flexDirection: 'row',
                gap: 14,
                padding: 14,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}
            >
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: radius.md,
                  backgroundColor: colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={item.icon} size={18} tone="primary" />
              </View>
              <View style={{ flex: 1 }}>
                <Text weight="semibold">{item.title}</Text>
                <Text size="sm" tone="muted">
                  {item.text}
                </Text>
              </View>
            </View>
          ))}
        </View>
        <Button
          size="lg"
          label="Get started"
          iconRight="arrow-forward"
          onPress={() => void start()}
        />
      </View>
    </Screen>
  );
}
