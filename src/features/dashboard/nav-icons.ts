import type { NavId } from '@/core';
import type { IconName } from '@/components/ui/Icon';

/** Vector icons for each dashboard section (web maps the same ids to Heroicons). */
export const NAV_ICONS: Record<NavId, { outline: IconName; filled: IconName }> = {
  overview: { outline: 'grid-outline', filled: 'grid' },
  orders: { outline: 'bag-handle-outline', filled: 'bag-handle' },
  customers: { outline: 'people-outline', filled: 'people' },
  analytics: { outline: 'bar-chart-outline', filled: 'bar-chart' },
  campaigns: { outline: 'megaphone-outline', filled: 'megaphone' },
  integrations: { outline: 'extension-puzzle-outline', filled: 'extension-puzzle' },
  team: { outline: 'shield-checkmark-outline', filled: 'shield-checkmark' },
  settings: { outline: 'settings-outline', filled: 'settings' },
};
