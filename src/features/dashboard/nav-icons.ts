import type { NavId } from '@/core';
import type { IconName } from '@/components/ui/Icon';

/** Vector icons (Ionicons) for each dashboard section, used by the sidebar and the tabs. */
export const NAV_ICONS: Record<NavId, { outline: IconName; filled: IconName }> = {
  overview: { outline: 'grid-outline', filled: 'grid' },
  users: { outline: 'people-outline', filled: 'people' },
  settings: { outline: 'settings-outline', filled: 'settings' },
};
