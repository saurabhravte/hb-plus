/**
 * The dashboard's sections, defined once. Web renders them in the sidebar;
 * iOS/Android show the "Store" section as bottom tabs and the rest under More.
 */
export type NavId =
  | 'overview'
  | 'orders'
  | 'customers'
  | 'analytics'
  | 'campaigns'
  | 'integrations'
  | 'team'
  | 'settings';

export type NavSection = 'main' | 'workspace' | 'account';

export interface NavItem {
  id: NavId;
  label: string;
  description: string;
  section: NavSection;
  /** Route path (Expo Router). */
  path: string;
  /** Shown as a bottom tab on iOS/Android (the rest live under More). */
  tab?: boolean;
  adminOnly?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Key numbers at a glance',
    section: 'main',
    path: '/dashboard',
    tab: true,
  },
  {
    id: 'orders',
    label: 'Orders',
    description: 'Every order and its status',
    section: 'main',
    path: '/orders',
    tab: true,
  },
  {
    id: 'customers',
    label: 'Customers',
    description: 'Who buys and how much',
    section: 'main',
    path: '/customers',
    tab: true,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'Trends, products and regions',
    section: 'main',
    path: '/analytics',
    tab: true,
  },
  {
    id: 'campaigns',
    label: 'Campaigns',
    description: 'Marketing campaigns',
    section: 'workspace',
    path: '/campaigns',
  },
  {
    id: 'integrations',
    label: 'Integrations',
    description: 'Connected tools',
    section: 'workspace',
    path: '/integrations',
  },
  {
    id: 'team',
    label: 'Team',
    description: 'Members and roles',
    section: 'workspace',
    path: '/team',
    adminOnly: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Profile and appearance',
    section: 'account',
    path: '/settings',
  },
];

export const NAV_SECTION_LABEL: Record<NavSection, string> = {
  main: 'Store',
  workspace: 'Workspace',
  account: 'Account',
};

export function navItemsFor(isAdmin: boolean): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
}

export function navItem(id: NavId): NavItem {
  return NAV_ITEMS.find((item) => item.id === id)!;
}
