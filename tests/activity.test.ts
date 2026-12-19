import { describe, expect, it } from 'bun:test';
import {
  AppError,
  busiestDay,
  displayName,
  filterMembers,
  firstName,
  formatChange,
  formatDate,
  formatDateTime,
  formatDuration,
  formatIsoDay,
  formatNumber,
  formatRelative,
  greeting,
  initials,
  navItemsFor,
  parseWorkspaceStats,
  percentChange,
  providerLabel,
  scaleToLevels,
  sessionTimeLeft,
  validateFullName,
  weekdayOf,
  type Profile,
} from '../src/core';

// Local-time output depends on the machine's time zone: pin it so the tests pass anywhere.
process.env.TZ = 'UTC';

const member = (over: Partial<Profile>): Profile => ({
  id: 'id',
  email: 'a@hbplus.fit',
  full_name: null,
  avatar_url: null,
  provider: 'google',
  role: 'user',
  is_demo: false,
  sign_in_count: 0,
  created_at: '2026-12-01T00:00:00Z',
  last_sign_in_at: null,
  ...over,
});

describe('percentChange', () => {
  it('compares with the previous period', () => {
    expect(percentChange(12, 10)).toBeCloseTo(20);
    expect(percentChange(5, 10)).toBeCloseTo(-50);
  });
  it('is null when there is nothing to compare with', () => {
    expect(percentChange(4, 0)).toBeNull();
    expect(percentChange(Number.NaN, 3)).toBeNull();
  });
});

describe('greeting', () => {
  it('follows the time of day', () => {
    expect(greeting(new Date('2026-12-19T08:00:00Z'))).toBe('Good morning');
    expect(greeting(new Date('2026-12-19T13:00:00Z'))).toBe('Good afternoon');
    expect(greeting(new Date('2026-12-19T20:00:00Z'))).toBe('Good evening');
  });
});

describe('scaleToLevels', () => {
  it('fills the rows for the largest value and keeps small values visible', () => {
    expect(scaleToLevels([0, 1, 5, 10], 8)).toEqual([0, 1, 4, 8]);
  });
  it('is all zero when there is no activity', () => {
    expect(scaleToLevels([0, 0, 0], 8)).toEqual([0, 0, 0]);
  });
});

describe('busiestDay', () => {
  it('returns the day with the most sign-ins', () => {
    const daily = [
      { date: '2026-12-17', count: 2 },
      { date: '2026-12-18', count: 5 },
      { date: '2026-12-19', count: 1 },
    ];
    expect(busiestDay(daily)?.date).toBe('2026-12-18');
  });
  it('is null without activity', () => {
    expect(busiestDay([{ date: '2026-12-19', count: 0 }])).toBeNull();
  });
});

describe('sessionTimeLeft', () => {
  const now = Date.parse('2026-12-19T10:00:00Z');
  it('counts minutes until the token expires', () => {
    expect(sessionTimeLeft(now / 1000 + 45 * 60, now)).toEqual({ minutes: 45, expired: false });
  });
  it('reports expired tokens', () => {
    expect(sessionTimeLeft(now / 1000 - 10, now).expired).toBe(true);
    expect(sessionTimeLeft(undefined, now).expired).toBe(true);
  });
});

describe('filterMembers', () => {
  const members = [
    member({
      id: '1',
      email: 'ada@hbplus.fit',
      full_name: 'Ada Admin',
      role: 'admin',
      last_sign_in_at: '2026-12-18T10:00:00Z',
    }),
    member({
      id: '2',
      email: 'uma@hbplus.fit',
      full_name: 'Uma User',
      last_sign_in_at: '2026-12-19T10:00:00Z',
    }),
    member({ id: '3', email: 'new@hbplus.fit' }),
  ];
  it('sorts by most recent sign-in', () => {
    expect(filterMembers(members, '').map((m) => m.id)).toEqual(['2', '1', '3']);
  });
  it('filters by role and search text', () => {
    expect(filterMembers(members, '', 'admin').map((m) => m.id)).toEqual(['1']);
    expect(filterMembers(members, 'UMA').map((m) => m.id)).toEqual(['2']);
    expect(filterMembers(members, 'new@').map((m) => m.id)).toEqual(['3']);
  });
});

describe('parseWorkspaceStats', () => {
  it('maps the database JSON', () => {
    const stats = parseWorkspaceStats({
      members: 3,
      admins: '1',
      new_members_7d: 2,
      active_today: 2,
      sign_ins_today: 4,
      sign_ins_7d: 9,
      sign_ins_prev_7d: 6,
      daily: [{ date: '2026-12-19', count: '4' }],
      timezone: 'Asia/Kolkata',
      generated_at: '2026-12-19T10:00:00Z',
    });
    expect(stats.admins).toBe(1);
    expect(stats.daily).toEqual([{ date: '2026-12-19', count: 4 }]);
    expect(stats.timeZone).toBe('Asia/Kolkata');
  });
  it('rejects anything else with an AppError', () => {
    expect(() => parseWorkspaceStats(null)).toThrow(AppError);
    expect(() => parseWorkspaceStats({ members: 1 })).toThrow(AppError);
  });
});

describe('profile helpers', () => {
  it('names people', () => {
    expect(displayName(member({ full_name: '  Jane Doe ' }))).toBe('Jane Doe');
    expect(displayName(member({ email: 'jane@hbplus.fit' }))).toBe('jane');
    expect(firstName(member({ full_name: 'Jane Doe' }))).toBe('Jane');
    expect(initials('Jane Doe')).toBe('JD');
    expect(initials('jane@hbplus.fit')).toBe('JA');
  });
  it('labels providers', () => {
    expect(providerLabel('google')).toBe('Google');
    expect(providerLabel('email')).toBe('Email');
    expect(providerLabel(null)).toBe('—');
  });
  it('validates names like the database does', () => {
    expect(validateFullName(' J ')).toBeDefined();
    expect(validateFullName('x'.repeat(81))).toBeDefined();
    expect(validateFullName('Jane')).toBeUndefined();
  });
  it('shows Users only to admins', () => {
    expect(navItemsFor(false).map((i) => i.id)).toEqual(['overview', 'settings']);
    expect(navItemsFor(true).map((i) => i.id)).toEqual(['overview', 'users', 'settings']);
  });
});

describe('formatters', () => {
  it('formats numbers and changes', () => {
    expect(formatNumber(41400)).toBe('41,400');
    expect(formatChange(4.0123)).toBe('+4.0%');
    expect(formatChange(-7.06)).toBe('-7.1%');
    expect(formatChange(null)).toBe('—');
  });
  it('formats dates and times', () => {
    expect(formatDate('2026-12-14T09:30:00Z')).toBe('Dec 14, 2026');
    expect(formatDateTime('2026-12-14T09:30:00Z')).toBe('Dec 14, 2026 · 09:30');
    expect(formatDate(null)).toBe('—');
    expect(formatIsoDay('2026-12-14')).toBe('Dec 14');
    expect(weekdayOf('2026-12-14')).toBe('Mon');
  });
  it('formats relative times and durations', () => {
    const now = Date.parse('2026-12-19T10:00:00Z');
    expect(formatRelative(now - 5_000, now)).toBe('just now');
    expect(formatRelative(now - 5 * 60_000, now)).toBe('5 min ago');
    expect(formatRelative('2026-12-17T10:00:00Z', now)).toBe('2 d ago');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(65)).toBe('1 h 5 min');
    expect(formatDuration(120)).toBe('2 h');
  });
});
