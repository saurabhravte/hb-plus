/**
 * Row types, mirroring the Supabase tables and views (see supabase/migrations).
 * Numeric columns arrive from PostgREST as strings; the parse* helpers
 * convert them once, at the edge.
 */

export type AppRole = 'admin' | 'user';
export type OrderStatus = 'pending' | 'paid' | 'refunded';
export type CampaignStatus = 'active' | 'paused' | 'scheduled' | 'draft';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  department_id: number | null;
  role: AppRole;
  is_demo: boolean;
  created_at: string;
  last_sign_in_at: string | null;
}

/** A row of the `order_details` view. */
export interface Order {
  id: number;
  reference: string;
  customer_name: string;
  customer_email: string;
  product: string;
  quantity: number;
  unit_price: number;
  total: number;
  status: OrderStatus;
  country: string;
  created_at: string;
}

export interface Country {
  code: string;
  name: string;
  lat: number;
  lon: number;
}

export interface Department {
  id: number;
  name: string;
}

export interface Campaign {
  id: number;
  name: string;
  channel: string;
  status: CampaignStatus;
  audience: number;
  conversions: number;
  starts_on: string;
}

export interface Integration {
  key: string;
  name: string;
  description: string;
  connected: boolean;
}

export const PROFILE_COLUMNS =
  'id, email, full_name, avatar_url, department_id, role, is_demo, created_at, last_sign_in_at';
export const ORDER_COLUMNS =
  'id, reference, customer_name, customer_email, product, quantity, unit_price, total, status, country, created_at';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  refunded: 'Refunded',
};

export const CAMPAIGN_STATUS_LABEL: Record<CampaignStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  scheduled: 'Scheduled',
  draft: 'Draft',
};

type Row = Record<string, unknown>;

export function parseOrder(row: Row): Order {
  return {
    id: Number(row.id),
    reference: String(row.reference),
    customer_name: String(row.customer_name),
    customer_email: String(row.customer_email),
    product: String(row.product),
    quantity: Number(row.quantity),
    unit_price: Number(row.unit_price),
    total: Number(row.total),
    status: row.status as OrderStatus,
    country: String(row.country),
    created_at: String(row.created_at),
  };
}

export function parseCountry(row: Row): Country {
  return {
    code: String(row.code),
    name: String(row.name),
    lat: Number(row.lat),
    lon: Number(row.lon),
  };
}

export function parseCampaign(row: Row): Campaign {
  return {
    id: Number(row.id),
    name: String(row.name),
    channel: String(row.channel),
    status: row.status as CampaignStatus,
    audience: Number(row.audience),
    conversions: Number(row.conversions),
    starts_on: String(row.starts_on),
  };
}

export const isAdmin = (profile: Pick<Profile, 'role'> | null | undefined): boolean =>
  profile?.role === 'admin';

/** "Jane Doe" -> "Jane"; falls back to the email's local part. */
export function firstName(
  profile: Pick<Profile, 'full_name' | 'email'> | null | undefined,
): string {
  const name = profile?.full_name?.trim();
  if (name) return name.split(/\s+/)[0]!;
  return profile?.email.split('@')[0] ?? 'there';
}

/** "Jane Doe" -> "JD", "jane@hbplus.fit" -> "JA" */
export function initials(nameOrEmail: string | null | undefined): string {
  const value = (nameOrEmail ?? '').trim();
  if (!value) return '?';
  const words = value.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0]![0]}${words[1]![0]}`.toUpperCase();
  return value.slice(0, 2).toUpperCase();
}

export const FULL_NAME_MIN = 2;
export const FULL_NAME_MAX = 80;

export interface ProfileInput {
  fullName: string;
  departmentId: number | null;
}

/** Same limits as the CHECK constraint on public.profiles.full_name. */
export function validateProfile(input: ProfileInput): { fullName?: string } {
  const name = input.fullName.trim();
  if (name.length < FULL_NAME_MIN) return { fullName: 'Enter your name (at least 2 characters).' };
  if (name.length > FULL_NAME_MAX)
    return { fullName: `Keep it under ${FULL_NAME_MAX} characters.` };
  return {};
}
