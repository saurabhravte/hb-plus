/**
 * Every error the apps can show maps to one of these codes.
 * UI code switches on the code, never on raw error text.
 */
export type ErrorCode =
  | 'AUTH_DOMAIN_RESTRICTED'
  | 'AUTH_CANCELLED'
  | 'AUTH_FAILED'
  | 'SESSION_EXPIRED'
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'NETWORK'
  | 'CONFIG'
  | 'UNKNOWN';

/** Exact wording required by the assignment. */
export const DOMAIN_RESTRICTED_MESSAGE =
  'Access restricted. Please login using your official domain email.';

export const ERROR_MESSAGES: Record<ErrorCode, { title: string; message: string }> = {
  AUTH_DOMAIN_RESTRICTED: { title: 'Access restricted', message: DOMAIN_RESTRICTED_MESSAGE },
  AUTH_CANCELLED: {
    title: 'Sign-in cancelled',
    message: 'You closed the Google window. Try again when you’re ready.',
  },
  AUTH_FAILED: { title: 'Sign-in failed', message: 'We couldn’t sign you in. Please try again.' },
  SESSION_EXPIRED: { title: 'Session expired', message: 'Please sign in again to continue.' },
  PERMISSION_DENIED: { title: 'No access', message: 'You don’t have permission to do that.' },
  NOT_FOUND: { title: 'Not found', message: 'We couldn’t find what you were looking for.' },
  VALIDATION: { title: 'Check your details', message: 'Some of the details aren’t valid.' },
  NETWORK: { title: 'You’re offline', message: 'Check your internet connection and try again.' },
  CONFIG: { title: 'App not configured', message: 'The app is missing its configuration.' },
  UNKNOWN: {
    title: 'Something went wrong',
    message: 'An unexpected error occurred. Please try again.',
  },
};

/** Codes where "Try again" makes sense. */
export const RETRYABLE_CODES: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  'AUTH_FAILED',
  'NETWORK',
  'UNKNOWN',
]);
