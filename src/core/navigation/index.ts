/**
 * The dashboard's sections, defined once. Web shows them in the sidebar;
 * iOS/Android show them as bottom tabs.
 */
export type NavId = 'overview' | 'users' | 'settings';

export type NavSection = 'main' | 'account';

export interface NavItem {
  id: NavId;
  label: string;
  description: string;
  section: NavSection;
  /** Route path (Expo Router). */
  path: '/dashboard' | '/users' | '/settings';
  adminOnly?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Your account and team activity',
    section: 'main',
    path: '/dashboard',
  },
  {
    id: 'users',
    label: 'Users',
    description: 'Members and roles',
    section: 'main',
    path: '/users',
    adminOnly: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Profile, appearance and log out',
    section: 'account',
    path: '/settings',
  },
];

export const NAV_SECTION_LABEL: Record<NavSection, string> = {
  main: 'Dashboard',
  account: 'Account',
};

export function navItemsFor(isAdmin: boolean): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
}
