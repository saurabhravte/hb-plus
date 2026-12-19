import { describe, expect, it, mock } from 'bun:test';
import {
  AppError,
  DOMAIN_RESTRICTED_MESSAGE,
  classifyError,
  oauthRedirectError,
  readOAuthRedirect,
  reportError,
  setErrorReporter,
  toAppError,
  type ErrorCode,
} from '../src/core';

describe('AppError', () => {
  it('uses the default message and title for its code', () => {
    const error = new AppError('AUTH_DOMAIN_RESTRICTED');
    expect(error.message).toBe(DOMAIN_RESTRICTED_MESSAGE);
    expect(error.title).toBe('Access restricted');
    expect(error.retryable).toBe(false);
  });

  it('marks network errors as retryable', () => {
    expect(new AppError('NETWORK').retryable).toBe(true);
  });
});

describe('classifyError', () => {
  it.each([
    [new TypeError('Failed to fetch'), 'NETWORK'],
    [new TypeError('Network request failed'), 'NETWORK'],
    [{ code: '42501', message: 'permission denied for table profiles' }, 'PERMISSION_DENIED'],
    [
      { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' },
      'NOT_FOUND',
    ],
    [{ code: '23514', message: 'new row violates check constraint' }, 'VALIDATION'],
    [
      { name: 'AuthApiError', message: 'Invalid Refresh Token: Refresh Token Not Found' },
      'SESSION_EXPIRED',
    ],
    [{ name: 'AuthApiError', message: 'Unable to exchange external code' }, 'AUTH_FAILED'],
    [
      new Error('Access restricted. Please login using your official domain email.'),
      'AUTH_DOMAIN_RESTRICTED',
    ],
    ['something odd', 'UNKNOWN'],
  ])('%o -> %s', (input, expected) => {
    expect(classifyError(input)).toBe(expected as ErrorCode);
  });
});

describe('toAppError', () => {
  it('keeps the original error for logs but a safe message for users', () => {
    const raw = { code: '42501', message: 'permission denied for table profiles' };
    const error = toAppError(raw, { screen: 'users' });
    expect(error.code).toBe('PERMISSION_DENIED');
    expect(error.message).not.toContain('table');
    expect(error.original).toBe(raw);
    expect(error.context).toEqual({ screen: 'users' });
  });

  it('passes AppErrors through unchanged', () => {
    const error = new AppError('NOT_FOUND');
    expect(toAppError(error)).toBe(error);
  });
});

describe('oauthRedirectError', () => {
  it('maps the database hook rejection to the required message', () => {
    const error = oauthRedirectError(
      'server_error',
      'Access restricted. Please login using your official domain email.',
    );
    expect(error?.code).toBe('AUTH_DOMAIN_RESTRICTED');
    expect(error?.message).toBe(DOMAIN_RESTRICTED_MESSAGE);
  });

  it('reads the rejection from a real-looking Supabase redirect (query or hash, URL-encoded)', () => {
    const urls = [
      'https://hbplus.netlify.app/auth/callback?error=server_error&error_code=unexpected_failure&error_description=Access+restricted.+Please+login+using+your+official+domain+email.',
      'https://hbplus.netlify.app/auth/callback#error=access_denied&error_description=Access%20restricted.%20Please%20login%20using%20your%20official%20domain%20email.',
      'hbplus://auth/callback?error=server_error&error_description=Access+restricted%3A+the+email+domain+is+not+allowed',
    ];
    for (const url of urls) {
      const { error, errorDescription } = readOAuthRedirect(url);
      const appError = oauthRedirectError(error, errorDescription);
      expect(appError?.code).toBe('AUTH_DOMAIN_RESTRICTED');
      expect(appError?.message).toBe(DOMAIN_RESTRICTED_MESSAGE);
    }
  });

  it('shows a generic failure for other errors', () => {
    expect(oauthRedirectError('server_error', 'Unable to exchange external code')?.code).toBe(
      'AUTH_FAILED',
    );
  });

  it('detects cancellation', () => {
    expect(oauthRedirectError('access_denied', null)?.code).toBe('AUTH_CANCELLED');
  });

  it('returns null without an error', () => {
    expect(oauthRedirectError(null, null)).toBeNull();
  });
});

describe('reportError', () => {
  it('sends unexpected errors to the reporter and skips expected ones', () => {
    const spy = mock(() => undefined);
    setErrorReporter(spy);
    reportError(new TypeError('Failed to fetch'));
    reportError(new AppError('AUTH_CANCELLED'));
    expect(spy).toHaveBeenCalledTimes(1);
    expect((spy.mock.calls[0] as unknown[])[0]).toMatchObject({ code: 'NETWORK' });
  });
});
