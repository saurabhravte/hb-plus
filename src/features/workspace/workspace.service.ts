import {
  parseCampaign,
  reportError,
  type Campaign,
  type CampaignStatus,
  type Integration,
} from '@/core';
import { supabase } from '@/lib/supabase';

export async function listCampaigns(): Promise<Campaign[]> {
  const { data, error } = await supabase
    .from('campaigns')
    .select('id, name, channel, status, audience, conversions, starts_on')
    .order('starts_on', { ascending: true });
  if (error) throw reportError(error, { op: 'campaigns.list' });
  return (data ?? []).map((row) => parseCampaign(row as Record<string, unknown>));
}

export async function listIntegrations(): Promise<Integration[]> {
  const { data, error } = await supabase
    .from('integrations')
    .select('key, name, description, connected')
    .order('name', { ascending: true })
    .returns<Integration[]>();
  if (error) throw reportError(error, { op: 'integrations.list' });
  return data ?? [];
}

/** Admin only (RLS). Zero updated rows means the caller isn't allowed. */
export async function setCampaignStatus(id: number, status: CampaignStatus): Promise<void> {
  const { data, error } = await supabase
    .from('campaigns')
    .update({ status })
    .eq('id', id)
    .select('id');
  if (error) throw reportError(error, { op: 'campaigns.setStatus' });
  if (!data || data.length === 0) throw reportError({ code: '42501', message: 'No row updated' });
}

/** Admin only (RLS). */
export async function setIntegrationConnected(key: string, connected: boolean): Promise<void> {
  const { data, error } = await supabase
    .from('integrations')
    .update({ connected })
    .eq('key', key)
    .select('key');
  if (error) throw reportError(error, { op: 'integrations.setConnected' });
  if (!data || data.length === 0) throw reportError({ code: '42501', message: 'No row updated' });
}
