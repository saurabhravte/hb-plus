import { useState } from 'react';
import { View } from 'react-native';
import { isAdmin, radius, type Integration } from '@/core';
import { useToast } from '@/components/feedback/toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { setIntegrationConnected } from '@/features/workspace/workspace.service';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useTheme } from '@/theme/theme-context';

function IntegrationCard({ integration, admin }: { integration: Integration; admin: boolean }) {
  const { colors } = useTheme();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    try {
      await setIntegrationConnected(integration.key, !integration.connected);
      toast.success(integration.connected ? 'Disconnected' : 'Connected', integration.name);
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={{ flex: 1, minWidth: 260, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.secondary,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text size="sm" weight="bold">
            {integration.name.slice(0, 2)}
          </Text>
        </View>
        <Badge
          label={integration.connected ? 'Connected' : 'Available'}
          variant={integration.connected ? 'soft' : 'muted'}
        />
      </View>
      <View style={{ gap: 2, flex: 1 }}>
        <Text weight="semibold">{integration.name}</Text>
        <Text size="sm" tone="muted">
          {integration.description}
        </Text>
      </View>
      {admin && (
        <Button
          variant="outline"
          size="sm"
          label={integration.connected ? 'Disconnect' : 'Connect'}
          loading={busy}
          onPress={() => void toggle()}
          style={{ alignSelf: 'flex-start' }}
        />
      )}
    </Card>
  );
}

export function IntegrationsScreen() {
  const { integrations } = useLiveData();
  const { profile } = useAuth();
  const { isWide } = useResponsiveLayout();
  const admin = isAdmin(profile);
  const connected = integrations.filter((i) => i.connected).length;

  return (
    <DashboardScreen
      title="Integrations"
      subtitle={`${connected} of ${integrations.length} connected`}
      back
    >
      <View style={{ flexDirection: isWide ? 'row' : 'column', flexWrap: 'wrap', gap: 12 }}>
        {integrations.map((integration) => (
          <IntegrationCard key={integration.key} integration={integration} admin={admin} />
        ))}
      </View>
    </DashboardScreen>
  );
}
