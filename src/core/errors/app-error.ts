import { ERROR_MESSAGES, RETRYABLE_CODES, type ErrorCode } from './codes';

interface AppErrorOptions {
  /** Overrides the default user-facing message for the code. */
  message?: string;
  /** The original error, kept for logging only (never shown to users). */
  cause?: unknown;
  /** Extra context for logs (screen, action, ids). */
  context?: Record<string, unknown>;
}

/**
 * The one error type the UI deals with. Its `message` is always safe to
 * show to users; technical details live in `cause` and `context`.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly title: string;
  readonly retryable: boolean;
  readonly context: Record<string, unknown>;
  /** Original error for logs (named `original` to avoid clashing with Error.cause). */
  readonly original: unknown;

  constructor(code: ErrorCode, options: AppErrorOptions = {}) {
    const defaults = ERROR_MESSAGES[code];
    super(options.message ?? defaults.message);
    this.name = 'AppError';
    this.code = code;
    this.title = defaults.title;
    this.retryable = RETRYABLE_CODES.has(code);
    this.original = options.cause;
    this.context = options.context ?? {};
  }
}

export const isAppError = (value: unknown): value is AppError => value instanceof AppError;
