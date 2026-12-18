import { toAppError } from './normalize';
import type { AppError } from './app-error';

export type ErrorReporter = (error: AppError) => void;

const consoleReporter: ErrorReporter = (error) => {
  // Technical details go to the console only; users see error.message.
  console.error(`[${error.code}] ${error.message}`, {
    context: error.context,
    cause: error.original,
  });
};

let reporter: ErrorReporter = consoleReporter;

/** Swap in Sentry, LogRocket, etc. in one place. */
export function setErrorReporter(next: ErrorReporter): void {
  reporter = next;
}

/** Normalises, reports and returns the error, so callers can `throw reportError(e)`. */
export function reportError(error: unknown, context?: Record<string, unknown>): AppError {
  const appError = toAppError(error, context);
  // Expected outcomes are not reported as failures.
  if (appError.code !== 'AUTH_CANCELLED' && appError.code !== 'AUTH_DOMAIN_RESTRICTED') {
    reporter(appError);
  }
  return appError;
}
