import { AppError, isAppError } from './app-error';
import type { ErrorCode } from './codes';

interface ErrorLike {
  name?: unknown;
  message?: unknown;
  code?: unknown;
  status?: unknown;
}

const asErrorLike = (value: unknown): ErrorLike =>
  typeof value === 'object' && value !== null ? (value as ErrorLike) : {};

const NETWORK_PATTERNS = [
  'failed to fetch',
  'network request failed',
  'networkerror',
  'load failed',
  'fetch failed',
];

/**
 * The database hook rejects other domains with DOMAIN_RESTRICTED_MESSAGE.
 * Supabase passes that text back (URL-encoded, sometimes reworded), so match
 * on its key phrases rather than the exact sentence.
 */
const DOMAIN_PATTERNS = ['access restricted', 'official domain', 'domain is not allowed'];

export function isDomainRestrictionText(text: string | null | undefined): boolean {
  const value = (text ?? '').toLowerCase();
  return DOMAIN_PATTERNS.some((pattern) => value.includes(pattern));
}

/** Picks an error code for any thrown value (Supabase auth, PostgREST, fetch, plain Error). */
export function classifyError(error: unknown): ErrorCode {
  if (isAppError(error)) return error.code;

  const { name, message, code, status } = asErrorLike(error);
  const text = String(message ?? '').toLowerCase();
  const errorCode = String(code ?? '');
  const httpStatus = typeof status === 'number' ? status : null;

  if (NETWORK_PATTERNS.some((pattern) => text.includes(pattern))) return 'NETWORK';
  if (isDomainRestrictionText(text)) return 'AUTH_DOMAIN_RESTRICTED';

  // Supabase Auth errors
  if (typeof name === 'string' && name.startsWith('Auth')) {
    if (text.includes('refresh token') || text.includes('jwt expired')) return 'SESSION_EXPIRED';
    return 'AUTH_FAILED';
  }

  // PostgREST / Postgres errors
  if (errorCode === '42501' || httpStatus === 401 || httpStatus === 403) return 'PERMISSION_DENIED';
  if (errorCode === 'PGRST116' || httpStatus === 404) return 'NOT_FOUND';
  if (
    errorCode === '23514' ||
    errorCode === '22001' ||
    errorCode === '23502' ||
    httpStatus === 422
  ) {
    return 'VALIDATION';
  }
  if (errorCode === 'PGRST301' || text.includes('jwt expired')) return 'SESSION_EXPIRED';

  return 'UNKNOWN';
}

/** Turns anything that was thrown into an AppError with a safe message. */
export function toAppError(error: unknown, context?: Record<string, unknown>): AppError {
  if (isAppError(error)) return error;
  return new AppError(classifyError(error), { cause: error, context });
}

/**
 * Maps an OAuth redirect error (from ?error=&error_description=) to an AppError.
 * The domain hook's message arrives here when a gmail.com account is rejected.
 */
export function oauthRedirectError(
  error: string | null,
  description: string | null,
): AppError | null {
  if (!error && !description) return null;
  const text = `${error ?? ''} ${description ?? ''}`.toLowerCase();
  if (isDomainRestrictionText(text)) {
    return new AppError('AUTH_DOMAIN_RESTRICTED', { cause: description });
  }
  if (text.includes('access_denied') || text.includes('cancel')) {
    return new AppError('AUTH_CANCELLED', { cause: description });
  }
  return new AppError('AUTH_FAILED', { cause: description });
}
