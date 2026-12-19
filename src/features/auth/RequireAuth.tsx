import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import { FullScreenLoader } from '@/components/feedback/FullScreenLoader';
import { useAuth } from './useAuth';

/**
 * Route guard for every signed-in screen, on every platform. Typing
 * /dashboard into the browser while signed out lands on /login, and nothing
 * protected renders while the session is being restored.
 * (UI only: the data itself is protected by RLS in the database.)
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader label="Checking your session…" />;
  if (status === 'unauthenticated') return <Redirect href="/login" />;
  return <>{children}</>;
}

/** Login is for signed-out users only. */
export function RequireGuest({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'authenticated') return <Redirect href="/dashboard" />;
  return <>{children}</>;
}

/** "/" : send people where they belong once the session is known. */
export function AuthRedirect() {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader label="Checking your session…" />;
  return <Redirect href={status === 'authenticated' ? '/dashboard' : '/login'} />;
}
