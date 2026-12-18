import { useCallback, useEffect, useRef, useState } from 'react';
import { reportError, type AppError } from '@/core';

export interface AsyncState<T> {
  data: T | undefined;
  error: AppError | null;
  loading: boolean;
  /** Time of the last successful load (ms). */
  loadedAt: number | null;
  reload: () => void;
}

/**
 * Runs an async loader and exposes { data, error, loading, reload }.
 * Every failure becomes an AppError (reported once), so screens only ever
 * render `error.title` / `error.message` and decide on `error.retryable`.
 */
export function useAsync<T>(
  loader: () => Promise<T>,
  deps: readonly unknown[],
  context?: Record<string, unknown>,
): AsyncState<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<AppError | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadedAt, setLoadedAt] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const contextRef = useRef(context);

  useEffect(() => {
    let active = true;
    loader()
      .then((result) => {
        if (!active) return;
        setData(result);
        setError(null);
        setLoadedAt(Date.now());
      })
      .catch((err: unknown) => {
        if (active) setError(reportError(err, contextRef.current));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [...deps, attempt]);

  const reload = useCallback(() => {
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  return { data, error, loading, loadedAt, reload };
}
