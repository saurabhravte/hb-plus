import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { radius } from '@/core';
import { Logo } from '@/components/layout/Logo';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { env } from '@/config/env';
import { useAuth } from '@/features/auth/useAuth';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { ThemeToggle } from '@/theme/ThemeControls';
import { useTheme } from '@/theme/theme-context';

const FEATURES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'shield-checkmark-outline',
    title: 'Company accounts only',
    text: 'Google sign-in, limited to your domain and enforced by the database.',
  },
  {
    icon: 'pulse-outline',
    title: 'Live by default',
    text: 'Orders, revenue and statuses update in real time on every screen.',
  },
  {
    icon: 'people-outline',
    title: 'Roles built in',
    text: 'Admins manage the team, orders and campaigns. Everyone else reads.',
  },
  {
    icon: 'phone-portrait-outline',
    title: 'Web and mobile',
    text: 'One codebase for the browser, iOS and Android.',
  },
  {
    icon: 'contrast-outline',
    title: 'Light and dark',
    text: 'Warm white by day, deep black by night.',
  },
  {
    icon: 'lock-closed-outline',
    title: 'Private by design',
    text: 'Row-level security keeps data inside the team.',
  },
];

const STEPS = [
  { title: 'Sign in with Google', text: 'Use your official company account.' },
  { title: 'Domain verified', text: 'Other domains are rejected before an account exists.' },
  { title: 'Live dashboard', text: 'Your store’s numbers, updating as they happen.' },
];

/** A decorative, data-free sketch of the dashboard (no numbers are shown here). */
function PreviewSketch() {
  const { colors } = useTheme();
  const bar = (width: number | `${number}%`, height = 8, color = colors.muted) => (
    <View style={{ width, height, borderRadius: radius.sm, backgroundColor: color }} />
  );
  const columns = [3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10];
  return (
    <View
      accessibilityLabel="Illustration of the dashboard"
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        backgroundColor: colors.card,
        padding: 14,
        gap: 12,
      }}
    >
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.dotEmpty }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: radius.md,
              padding: 12,
              gap: 10,
              backgroundColor: colors.background,
            }}
          >
            {bar('50%')}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
              }}
            >
              {bar('40%', 18, colors.secondary)}
              <View style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end' }}>
                {columns.slice(i * 2, i * 2 + 6).map((h, j) => (
                  <View key={j} style={{ gap: 3 }}>
                    {Array.from({ length: 6 }, (_, k) => (
                      <View
                        key={k}
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: 2,
                          backgroundColor:
                            6 - k <= Math.ceil(h / 2) ? colors.primary : colors.dotEmpty,
                        }}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Web home page. (iOS/Android show the one-time welcome screen instead.) */
export function LandingScreen() {
  const { colors } = useTheme();
  const { status } = useAuth();
  const { isWide, gutter } = useResponsiveLayout();
  const signedIn = status === 'authenticated';
  const cta = () => router.navigate(signedIn ? '/dashboard' : '/login');
  const section = {
    maxWidth: 1080,
    width: '100%' as const,
    alignSelf: 'center' as const,
    paddingHorizontal: gutter,
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View
          style={[section, { flexDirection: 'row', alignItems: 'center', height: 64, gap: 10 }]}
        >
          <Logo />
          <View style={{ flex: 1 }} />
          <ThemeToggle />
          <Button label={signedIn ? 'Open dashboard' : 'Sign in'} onPress={cta} />
        </View>
      </View>

      <View
        style={[
          section,
          { paddingTop: isWide ? 96 : 56, paddingBottom: 56, alignItems: 'center', gap: 22 },
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            paddingHorizontal: 10,
            paddingVertical: 4,
            backgroundColor: colors.card,
          }}
        >
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
          <Text size="xs" weight="semibold">
            For the {env.allowedDomains[0]} team
          </Text>
        </View>
        <Text
          weight="extrabold"
          style={{
            fontSize: isWide ? 60 : 40,
            lineHeight: isWide ? 64 : 44,
            letterSpacing: -1.5,
            textAlign: 'center',
          }}
        >
          Your store,{'\n'}at a glance.
        </Text>
        <Text size="lg" tone="muted" style={{ textAlign: 'center', maxWidth: 560 }}>
          One calm, live dashboard for orders, customers and trends. Sign in with your company
          Google account.
        </Text>
        <View
          style={{
            flexDirection: isWide ? 'row' : 'column',
            gap: 10,
            alignSelf: isWide ? 'center' : 'stretch',
          }}
        >
          <Button
            size="lg"
            label={signedIn ? 'Open dashboard' : 'Sign in with Google'}
            iconRight="arrow-forward"
            onPress={cta}
          />
        </View>
        <View style={{ width: '100%', maxWidth: 860, marginTop: 28 }}>
          <PreviewSketch />
        </View>
      </View>

      <View
        style={{ borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card }}
      >
        <View style={[section, { paddingVertical: 72, gap: 36 }]}>
          <Text size="3xl" weight="bold" style={{ letterSpacing: -0.6 }}>
            Everything the team needs, nothing it doesn’t.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 32, columnGap: 32 }}>
            {FEATURES.map((feature) => (
              <View key={feature.title} style={{ width: isWide ? '30%' : '100%', gap: 8 }}>
                <View
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: colors.background,
                  }}
                >
                  <Icon name={feature.icon} size={18} tone="primary" />
                </View>
                <Text weight="semibold">{feature.title}</Text>
                <Text size="sm" tone="muted">
                  {feature.text}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={{ borderTopWidth: 1, borderTopColor: colors.border }}>
        <View style={[section, { paddingVertical: 72, gap: 28 }]}>
          <Text size="3xl" weight="bold" style={{ letterSpacing: -0.6 }}>
            How sign-in works
          </Text>
          <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12 }}>
            {STEPS.map((step, index) => (
              <View
                key={step.title}
                style={{
                  flex: 1,
                  gap: 6,
                  padding: 18,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  backgroundColor: colors.card,
                }}
              >
                <Text size="sm" weight="bold" tone="primary">
                  0{index + 1}
                </Text>
                <Text weight="semibold">{step.title}</Text>
                <Text size="sm" tone="muted">
                  {step.text}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={{ borderTopWidth: 1, borderTopColor: colors.border }}>
        <View
          style={[
            section,
            {
              paddingVertical: 28,
              flexDirection: isWide ? 'row' : 'column',
              justifyContent: 'space-between',
              gap: 6,
            },
          ]}
        >
          <Text size="sm" tone="muted">
            © {new Date().getFullYear()} HBPLUS
          </Text>
          <Text size="sm" tone="muted">
            Access limited to {env.allowedDomains.map((d) => `@${d}`).join(', ')} accounts.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
