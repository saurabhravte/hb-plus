import type { Order, OrderStatus } from '../types';

/**
 * Pure functions that turn a list of orders into everything the dashboards
 * show. Web and mobile call the same functions, so their numbers always match.
 * All dates are UTC days.
 */

export type PeriodDays = 7 | 30 | 90;

export const PERIODS: { value: PeriodDays; label: string; short: string }[] = [
  { value: 7, label: 'Last 7 days', short: '7D' },
  { value: 30, label: 'Last 30 days', short: '30D' },
  { value: 90, label: 'Last 90 days', short: '90D' },
];

const DAY_MS = 86_400_000;

const time = (iso: string) => new Date(iso).getTime();
const dayKey = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const endOfUtcDay = (ms: number) => Math.floor(ms / DAY_MS) * DAY_MS + DAY_MS;

/** Latest order time: dashboards are "as of" the newest data, so demo data never looks empty. */
export function anchorTime(orders: readonly Order[]): number {
  let latest = 0;
  for (const order of orders) latest = Math.max(latest, time(order.created_at));
  return latest || Date.now();
}

function inWindow(orders: readonly Order[], end: number, days: number): Order[] {
  const start = end - days * DAY_MS;
  return orders.filter((order) => {
    const t = time(order.created_at);
    return t >= start && t < end;
  });
}

/** Orders in the period that ends with the anchor day (time-based, so any timezone offset works). */
export function ordersInPeriod(
  orders: readonly Order[],
  days: PeriodDays | number,
  anchor: number = anchorTime(orders),
): Order[] {
  return inWindow(orders, endOfUtcDay(anchor), days);
}

export interface Metric {
  value: number;
  /** % change vs the previous period of the same length; null when there is nothing to compare. */
  change: number | null;
}

export interface Summary {
  revenue: Metric;
  orders: Metric;
  pending: Metric;
  refunded: Metric;
  averageOrderValue: Metric;
  customers: Metric;
}

const percentChange = (current: number, previous: number): number | null =>
  previous === 0 ? null : ((current - previous) / previous) * 100;

const revenueOf = (orders: readonly Order[]) =>
  orders.reduce((sum, order) => (order.status === 'refunded' ? sum : sum + order.total), 0);

function totals(orders: readonly Order[]) {
  const revenue = revenueOf(orders);
  const billable = orders.filter((order) => order.status !== 'refunded').length;
  return {
    revenue,
    orders: orders.length,
    pending: orders.filter((order) => order.status === 'pending').length,
    refunded: orders.filter((order) => order.status === 'refunded').length,
    averageOrderValue: billable === 0 ? 0 : revenue / billable,
    customers: new Set(orders.map((order) => order.customer_email)).size,
  };
}

export function summarize(
  orders: readonly Order[],
  days: PeriodDays,
  anchor: number = anchorTime(orders),
): Summary {
  const end = endOfUtcDay(anchor);
  const current = totals(inWindow(orders, end, days));
  const previous = totals(inWindow(orders, end - days * DAY_MS, days));
  const metric = (key: keyof typeof current): Metric => ({
    value: current[key],
    change: percentChange(current[key], previous[key]),
  });
  return {
    revenue: metric('revenue'),
    orders: metric('orders'),
    pending: metric('pending'),
    refunded: metric('refunded'),
    averageOrderValue: metric('averageOrderValue'),
    customers: metric('customers'),
  };
}

export interface DailyPoint {
  /** YYYY-MM-DD (UTC) */
  date: string;
  revenue: number;
  orders: number;
  pending: number;
}

/** One point per day for the period, oldest first, including empty days. */
export function dailySeries(
  orders: readonly Order[],
  days: PeriodDays | number,
  anchor: number = anchorTime(orders),
): DailyPoint[] {
  const end = endOfUtcDay(anchor);
  const points = new Map<string, DailyPoint>();
  for (let i = days; i >= 1; i--) {
    const key = dayKey(end - i * DAY_MS);
    points.set(key, { date: key, revenue: 0, orders: 0, pending: 0 });
  }
  for (const order of inWindow(orders, end, days)) {
    const point = points.get(dayKey(time(order.created_at)));
    if (!point) continue;
    point.orders += 1;
    if (order.status === 'pending') point.pending += 1;
    if (order.status !== 'refunded') point.revenue += order.total;
  }
  return [...points.values()];
}

export interface ForecastPoint {
  date: string;
  revenue: number;
}

/**
 * Projects the next days with a least-squares trend over the recent series.
 * Deliberately simple: it is a visual guide, not a financial forecast.
 */
export function forecastRevenue(series: readonly DailyPoint[], ahead: number): ForecastPoint[] {
  if (series.length === 0 || ahead <= 0) return [];
  const recent = series.slice(-14);
  const n = recent.length;
  const meanX = (n - 1) / 2;
  const meanY = recent.reduce((sum, p) => sum + p.revenue, 0) / n;
  let numerator = 0;
  let denominator = 0;
  recent.forEach((point, x) => {
    numerator += (x - meanX) * (point.revenue - meanY);
    denominator += (x - meanX) ** 2;
  });
  const slope = denominator === 0 ? 0 : numerator / denominator;
  const lastDate = time(`${series[series.length - 1]!.date}T00:00:00Z`);

  return Array.from({ length: ahead }, (_, i) => ({
    date: dayKey(lastDate + (i + 1) * DAY_MS),
    revenue: Math.max(0, meanY + slope * (n - 1 - meanX + i + 1)),
  }));
}

export interface CustomerSummary {
  email: string;
  name: string;
  country: string;
  orders: number;
  spent: number;
  lastOrderAt: string;
}

/** Customers ranked by money spent (refunds excluded). */
export function summarizeCustomers(orders: readonly Order[]): CustomerSummary[] {
  const byEmail = new Map<string, CustomerSummary>();
  for (const order of orders) {
    const existing = byEmail.get(order.customer_email);
    const spent = order.status === 'refunded' ? 0 : order.total;
    if (!existing) {
      byEmail.set(order.customer_email, {
        email: order.customer_email,
        name: order.customer_name,
        country: order.country,
        orders: 1,
        spent,
        lastOrderAt: order.created_at,
      });
      continue;
    }
    existing.orders += 1;
    existing.spent += spent;
    if (time(order.created_at) > time(existing.lastOrderAt))
      existing.lastOrderAt = order.created_at;
  }
  return [...byEmail.values()].sort((a, b) => b.spent - a.spent);
}

export interface CountryShare {
  country: string;
  orders: number;
  revenue: number;
  /** 0..1 share of all orders */
  share: number;
}

export function ordersByCountry(orders: readonly Order[]): CountryShare[] {
  const byCountry = new Map<string, CountryShare>();
  for (const order of orders) {
    const entry = byCountry.get(order.country) ?? {
      country: order.country,
      orders: 0,
      revenue: 0,
      share: 0,
    };
    entry.orders += 1;
    if (order.status !== 'refunded') entry.revenue += order.total;
    byCountry.set(order.country, entry);
  }
  const total = orders.length || 1;
  return [...byCountry.values()]
    .map((entry) => ({ ...entry, share: entry.orders / total }))
    .sort((a, b) => b.orders - a.orders);
}

export function statusBreakdown(orders: readonly Order[]): Record<OrderStatus, number> {
  const counts: Record<OrderStatus, number> = { pending: 0, paid: 0, refunded: 0 };
  for (const order of orders) counts[order.status] += 1;
  return counts;
}

export interface TopProduct {
  product: string;
  units: number;
  revenue: number;
}

export function topProducts(orders: readonly Order[], limit = 5): TopProduct[] {
  const byProduct = new Map<string, TopProduct>();
  for (const order of orders) {
    if (order.status === 'refunded') continue;
    const entry = byProduct.get(order.product) ?? { product: order.product, units: 0, revenue: 0 };
    entry.units += order.quantity;
    entry.revenue += order.total;
    byProduct.set(order.product, entry);
  }
  return [...byProduct.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export type StatusFilter = OrderStatus | 'all';

/** Search (reference, customer, product) + status filter, newest first. */
export function filterOrders(
  orders: readonly Order[],
  { query = '', status = 'all' }: { query?: string; status?: StatusFilter },
): Order[] {
  const needle = query.trim().toLowerCase();
  return orders
    .filter((order) => status === 'all' || order.status === status)
    .filter(
      (order) =>
        !needle ||
        order.reference.toLowerCase().includes(needle) ||
        order.customer_name.toLowerCase().includes(needle) ||
        order.customer_email.toLowerCase().includes(needle) ||
        order.product.toLowerCase().includes(needle),
    )
    .sort((a, b) => time(b.created_at) - time(a.created_at));
}

/** Scales values to whole "dots" (0..rows) for the dot-matrix charts. */
export function toDotLevels(values: readonly number[], rows: number): number[] {
  const max = Math.max(0, ...values);
  if (max === 0) return values.map(() => 0);
  return values.map((value) => (value <= 0 ? 0 : Math.max(1, Math.round((value / max) * rows))));
}
