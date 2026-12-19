import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { AppError } from '@/core';
import { ErrorState } from '@/components/feedback/ErrorState';
import { FullScreenLoader } from '@/components/feedback/FullScreenLoader';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { useAuth } from './useAuth';

/**
 * A saved session that couldn't be checked (no internet, server hiccup).
 * The session is kept: try again, or log out on purpose.
 */
function SessionProblem() {
  const { error, retry, signOut, isSigningOut } = useAuth();
  return (
    <Screen centered>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <ErrorState
          error={error ?? new AppError('NETWORK')}
          onRetry={() => void retry()}
          alwaysRetry
        />
        <Button
          variant="ghost"
          size="sm"
          icon="log-out-outline"
          label="Log out"
          loading={isSigningOut}
          onPress={() => void signOut()}
        />
      </View>
    </Screen>
  );
}

/**
 * Route guard for every signed-in screen, on every platform. Typing
 * /dashboard into the browser while signed out lands on /login, and nothing
 * protected renders while the session is being restored.
 * (UI only: the data itself is protected by RLS in the database.)
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader label="Checking your session…" />;
  if (status === 'error') return <SessionProblem />;
  if (status === 'unauthenticated') return <Redirect href="/login" />;
  return <>{children}</>;
}

/** Login is for signed-out users only. */
export function RequireGuest({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'error') return <SessionProblem />;
  if (status === 'authenticated') return <Redirect href="/dashboard" />;
  return <>{children}</>;
}

/** "/" : send people where they belong once the session is known. */
export function AuthRedirect() {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader label="Checking your session…" />;
  if (status === 'error') return <SessionProblem />;
  return <Redirect href={status === 'authenticated' ? '/dashboard' : '/login'} />;
}
