import { describe, expect, it } from 'bun:test';
import {
  dailySeries,
  filterOrders,
  forecastRevenue,
  formatChange,
  formatCompact,
  formatCurrency,
  formatDay,
  formatRelative,
  ordersByCountry,
  ordersInPeriod,
  summarizeCustomers,
  summarize,
  toDotLevels,
  gridPoint,
  validateProfile,
  type Order,
} from '../src/core';

let nextId = 1;
function order(partial: Partial<Order> & { created_at: string }): Order {
  const quantity = partial.quantity ?? 1;
  const unit_price = partial.unit_price ?? 100;
  return {
    id: nextId++,
    reference: partial.reference ?? `#0${nextId}`,
    customer_name: partial.customer_name ?? 'Ana Ruiz',
    customer_email: partial.customer_email ?? 'ana@example.com',
    product: partial.product ?? 'Oak Chair',
    quantity,
    unit_price,
    total: quantity * unit_price,
    status: partial.status ?? 'paid',
    country: partial.country ?? 'IN',
    created_at: partial.created_at,
  };
}

const orders: Order[] = [
  // current 7-day window ends 2026-12-15 (anchor day 2026-12-14)
  order({ created_at: '2026-12-14T10:00:00Z', unit_price: 300 }),
  order({
    created_at: '2026-12-13T10:00:00Z',
    unit_price: 200,
    status: 'pending',
    customer_email: 'li@example.com',
    customer_name: 'Li Wei',
    country: 'SG',
  }),
  order({ created_at: '2026-12-10T10:00:00Z', unit_price: 500, status: 'refunded' }),
  // previous window
  order({ created_at: '2026-12-05T10:00:00Z', unit_price: 250 }),
];

describe('summarize', () => {
  const summary = summarize(orders, 7);

  it('excludes refunds from revenue', () => {
    expect(summary.revenue.value).toBe(500);
  });

  it('compares with the previous period', () => {
    expect(summary.revenue.change).toBeCloseTo(100);
    expect(summary.orders.value).toBe(3);
    expect(summary.orders.change).toBeCloseTo(200);
  });

  it('counts pending orders and unique customers', () => {
    expect(summary.pending.value).toBe(1);
    expect(summary.pending.change).toBeNull();
    expect(summary.customers.value).toBe(2);
  });
});

describe('ordersInPeriod', () => {
  it('uses real time, so timezone offsets in timestamps do not matter', () => {
    const local = order({ created_at: '2026-12-14T03:00:00+05:30' }); // 2026-12-13T21:30Z
    const inside = ordersInPeriod([...orders, local], 7);
    expect(inside).toContain(local);
    expect(ordersInPeriod(orders, 7)).toHaveLength(3);
  });
});

describe('dailySeries', () => {
  it('returns one point per day, oldest first, with empty days', () => {
    const series = dailySeries(orders, 7);
    expect(series).toHaveLength(7);
    expect(series[0]!.date).toBe('2026-12-08');
    expect(series[6]).toEqual({ date: '2026-12-14', revenue: 300, orders: 1, pending: 0 });
  });
});

describe('forecastRevenue', () => {
  it('continues a rising trend and never goes negative', () => {
    const series = [100, 200, 300].map((revenue, i) => ({
      date: `2026-12-0${i + 1}`,
      revenue,
      orders: 1,
      pending: 0,
    }));
    const forecast = forecastRevenue(series, 2);
    expect(forecast.map((p) => p.date)).toEqual(['2026-12-04', '2026-12-05']);
    expect(forecast[0]!.revenue).toBeCloseTo(400);
  });
});

describe('customers and countries', () => {
  it('ranks customers by spend', () => {
    const [top] = summarizeCustomers(orders);
    expect(top!.email).toBe('ana@example.com');
    expect(top!.orders).toBe(3);
    expect(top!.spent).toBe(550);
  });

  it('computes country shares', () => {
    const [first, second] = ordersByCountry(orders);
    expect(first).toMatchObject({ country: 'IN', orders: 3, share: 0.75 });
    expect(second).toMatchObject({ country: 'SG', orders: 1 });
  });
});

describe('filterOrders', () => {
  it('filters by status and search text, newest first', () => {
    expect(filterOrders(orders, { status: 'pending' })).toHaveLength(1);
    expect(filterOrders(orders, { query: 'li wei' })[0]!.customer_name).toBe('Li Wei');
    expect(filterOrders(orders, {})[0]!.created_at).toBe('2026-12-14T10:00:00Z');
  });
});

describe('toDotLevels', () => {
  it('scales to whole dots and keeps small non-zero values visible', () => {
    expect(toDotLevels([0, 1, 50, 100], 10)).toEqual([0, 1, 5, 10]);
  });
});

describe('formatters', () => {
  it('formats money and numbers the same on every platform', () => {
    expect(formatCurrency(41400)).toBe('$41,400');
    expect(formatCurrency(-12.5, 2)).toBe('-$12.50');
    expect(formatCompact(1520)).toBe('1.5k');
    expect(formatCompact(2_400_000)).toBe('2.4M');
    expect(formatChange(4.02)).toBe('+4.0%');
    expect(formatChange(-7.06)).toBe('-7.1%');
    expect(formatChange(null)).toBe('—');
    expect(formatDay('2026-12-14T23:30:00Z')).toBe('Dec 14');
  });

  it('formats relative time', () => {
    const now = Date.UTC(2026, 11, 17, 12);
    expect(formatRelative(now - 30_000, now)).toBe('30 sec ago');
    expect(formatRelative(now - 3 * 3_600_000, now)).toBe('3 h ago');
  });
});

describe('validateProfile', () => {
  it('requires a name between 2 and 80 characters', () => {
    expect(validateProfile({ fullName: ' ', departmentId: null }).fullName).toBeDefined();
    expect(validateProfile({ fullName: 'Jane Doe', departmentId: 1 })).toEqual({});
    expect(
      validateProfile({ fullName: 'x'.repeat(81), departmentId: null }).fullName,
    ).toBeDefined();
  });
});

describe('gridPoint', () => {
  it('places coordinates on the world grid', () => {
    expect(gridPoint({ lat: 21, lon: 78 })).toEqual({ col: 51, row: 12 });
    expect(gridPoint({ lat: 21, lon: 78 }, 2)).toEqual({ col: 26, row: 6 });
  });
});
