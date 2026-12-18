import { describe, expect, it } from 'bun:test';
import {
  getEmailDomain,
  isAllowedEmail,
  parseAllowedDomains,
  readOAuthRedirect,
} from '../src/core';

describe('isAllowedEmail', () => {
  it('allows the official domain', () => {
    expect(isAllowedEmail('example@hbplus.fit')).toBe(true);
  });

  it('is case- and whitespace-insensitive', () => {
    expect(isAllowedEmail('  Example@HBPLUS.fit ')).toBe(true);
  });

  it('rejects other domains', () => {
    expect(isAllowedEmail('example@gmail.com')).toBe(false);
  });

  it('rejects look-alike domains that only end with the allowed text', () => {
    expect(isAllowedEmail('attacker@evilhbplus.fit')).toBe(false);
  });

  it('rejects subdomains unless listed', () => {
    expect(isAllowedEmail('a@mail.hbplus.fit')).toBe(false);
    expect(isAllowedEmail('a@mail.hbplus.fit', ['mail.hbplus.fit'])).toBe(true);
  });

  it('rejects malformed or empty input', () => {
    for (const bad of ['', 'hbplus.fit', '@hbplus.fit', 'a@b@hbplus.fit', null, undefined]) {
      expect(isAllowedEmail(bad)).toBe(false);
    }
  });

  it('extracts the lower-cased domain', () => {
    expect(getEmailDomain('A@HbPlus.Fit')).toBe('hbplus.fit');
  });
});

describe('parseAllowedDomains', () => {
  it('splits, trims and strips a leading @', () => {
    expect(parseAllowedDomains(' @hbplus.fit, Example.com ,')).toEqual([
      'hbplus.fit',
      'example.com',
    ]);
  });

  it('falls back to the default list', () => {
    expect(parseAllowedDomains(undefined)).toEqual(['hbplus.fit']);
  });
});

describe('readOAuthRedirect', () => {
  it('reads the code from the query string', () => {
    expect(readOAuthRedirect('hbplus://auth/callback?code=abc123').code).toBe('abc123');
  });

  it('reads and decodes errors from the query string', () => {
    const result = readOAuthRedirect(
      'https://app.example/auth/callback?error=server_error&error_description=Access+restricted.+Please+login',
    );
    expect(result.error).toBe('server_error');
    expect(result.errorDescription).toBe('Access restricted. Please login');
  });

  it('reads errors from the hash', () => {
    const result = readOAuthRedirect(
      'hbplus://auth/callback#error=access_denied&error_description=User%20cancelled',
    );
    expect(result.error).toBe('access_denied');
    expect(result.errorDescription).toBe('User cancelled');
  });

  it('returns nulls when nothing is present', () => {
    expect(readOAuthRedirect('https://app.example/auth/callback')).toEqual({
      code: null,
      error: null,
      errorDescription: null,
    });
  });
});
