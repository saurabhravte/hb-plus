/**
 * Small, dependency-free formatters. Implemented by hand (not Intl) so web
 * browsers and React Native's Hermes engine print exactly the same text.
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function groupThousands(integer: string): string {
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 41400 -> "41,400"; 1234.5 with 2 decimals -> "1,234.50" */
export function formatNumber(value: number, decimals = 0): string {
  const sign = value < 0 ? '-' : '';
  const [integer, fraction] = Math.abs(value).toFixed(decimals).split('.');
  return `${sign}${groupThousands(integer!)}${fraction ? `.${fraction}` : ''}`;
}

/** 41400 -> "$41,400" */
export function formatCurrency(value: number, decimals = 0): string {
  const formatted = formatNumber(Math.abs(value), decimals);
  return value < 0 ? `-$${formatted}` : `$${formatted}`;
}

/** 1520 -> "1.5k", 2400000 -> "2.4M" */
export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'k'],
  ];
  for (const [size, suffix] of units) {
    if (abs >= size) {
      const scaled = abs / size;
      const text = scaled >= 100 ? scaled.toFixed(0) : scaled.toFixed(1).replace(/\.0$/, '');
      return `${sign}${text}${suffix}`;
    }
  }
  return `${sign}${formatNumber(abs)}`;
}

export function formatCompactCurrency(value: number): string {
  return value < 0 ? `-$${formatCompact(-value)}` : `$${formatCompact(value)}`;
}

/** 4.0123 -> "+4.0%", -7.06 -> "-7.1%", null -> "—" */
export function formatChange(change: number | null): string {
  if (change === null || !Number.isFinite(change)) return '—';
  const sign = change > 0 ? '+' : change < 0 ? '-' : '';
  return `${sign}${Math.abs(change).toFixed(1)}%`;
}

/** 0.1234 -> "12.3%" */
export function formatPercent(ratio: number, decimals = 1): string {
  return `${(ratio * 100).toFixed(decimals)}%`;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "2026-12-14T09:30:00Z" -> "Dec 14" (UTC, so every device agrees) */
export function formatDay(value: string | number | Date): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
}

/** -> "Dec 14, 2026" */
export function formatDate(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDay(date)}, ${date.getUTCFullYear()}`;
}

/** -> "Dec 14, 2026 · 09:30 UTC" */
export function formatDateTime(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${formatDate(date)} · ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

/** Milliseconds ago -> "just now", "30 sec ago", "5 min ago", "3 h ago", "2 d ago" */
export function formatRelative(from: number, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - from) / 1000));
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds} sec ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}
