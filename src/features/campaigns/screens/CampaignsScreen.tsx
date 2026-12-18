import { useState } from 'react';
import { View } from 'react-native';
import {
  CAMPAIGN_STATUS_LABEL,
  formatDate,
  formatNumber,
  formatPercent,
  isAdmin,
  type Campaign,
} from '@/core';
import { EmptyState } from '@/components/feedback/ErrorState';
import { useToast } from '@/components/feedback/toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { setCampaignStatus } from '@/features/workspace/workspace.service';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

const VARIANT = { active: 'soft', paused: 'muted', scheduled: 'outline', draft: 'muted' } as const;

function CampaignCard({ campaign, admin }: { campaign: Campaign; admin: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const toggle =
    campaign.status === 'active' ? 'paused' : campaign.status === 'paused' ? 'active' : null;
  const conversion = campaign.audience > 0 ? campaign.conversions / campaign.audience : null;

  const run = async () => {
    if (!toggle) return;
    setBusy(true);
    try {
      await setCampaignStatus(campaign.id, toggle);
      toast.success(toggle === 'paused' ? 'Campaign paused' : 'Campaign resumed', campaign.name);
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={{ flex: 1, minWidth: 260, gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <Text weight="semibold" style={{ flex: 1 }}>
          {campaign.name}
        </Text>
        <Badge label={CAMPAIGN_STATUS_LABEL[campaign.status]} variant={VARIANT[campaign.status]} />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {[
          ['Channel', campaign.channel],
          ['Audience', campaign.audience ? formatNumber(campaign.audience) : '—'],
          ['Conversion', conversion === null ? '—' : formatPercent(conversion)],
        ].map(([label, value]) => (
          <View key={label} style={{ flex: 1 }}>
            <Text size="xs" tone="muted">
              {label}
            </Text>
            <Text size="sm" weight="semibold">
              {value}
            </Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text size="xs" tone="muted">
          Starts {formatDate(`${campaign.starts_on}T00:00:00Z`)}
        </Text>
        {admin && toggle && (
          <Button
            variant="outline"
            size="sm"
            label={toggle === 'paused' ? 'Pause' : 'Resume'}
            loading={busy}
            onPress={() => void run()}
          />
        )}
      </View>
    </Card>
  );
}

export function CampaignsScreen() {
  const { campaigns } = useLiveData();
  const { profile } = useAuth();
  const { isWide } = useResponsiveLayout();
  const admin = isAdmin(profile);

  return (
    <DashboardScreen
      title="Campaigns"
      subtitle={`${campaigns.length} campaigns${admin ? ' · admins can pause and resume' : ''}`}
      back
    >
      {campaigns.length === 0 ? (
        <Card>
          <EmptyState icon="megaphone-outline" title="No campaigns yet" />
        </Card>
      ) : (
        <View style={{ flexDirection: isWide ? 'row' : 'column', flexWrap: 'wrap', gap: 12 }}>
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} admin={admin} />
          ))}
        </View>
      )}
    </DashboardScreen>
  );
}
