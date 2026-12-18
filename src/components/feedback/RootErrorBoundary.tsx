import { useMemo } from 'react';
import { View } from 'react-native';
import type { ErrorBoundaryProps } from 'expo-router';
import { palette, reportError } from '@/core';
import { ErrorState } from './ErrorState';

/**
 * Expo Router renders this when a screen throws (exported from the root
 * layout as `ErrorBoundary`). The error is reported once and shown calmly.
 * Uses the light palette directly: the theme provider may be what failed.
 */
export function RootErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const appError = useMemo(() => reportError(error, { boundary: 'root' }), [error]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.light.background, justifyContent: 'center' }}>
      <ErrorState error={appError} alwaysRetry onRetry={() => void retry()} />
    </View>
  );
}
