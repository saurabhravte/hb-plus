import { AppError, isAllowedEmail, reportError } from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';

/**
 * Email + password sign-in, used only by the demo accounts in the README.
 * The same domain rule applies before anything is sent.
 */
export async function signInWithEmail(email: string, password: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!isAllowedEmail(normalized, env.allowedDomains)) throw new AppError('AUTH_DOMAIN_RESTRICTED');
  if (!password) throw new AppError('VALIDATION', { message: 'Enter your password.' });

  const { error } = await supabase.auth.signInWithPassword({ email: normalized, password });
  if (!error) return;
  if (error.message.toLowerCase().includes('invalid login credentials')) {
    throw new AppError('AUTH_FAILED', { message: 'Email or password is incorrect.', cause: error });
  }
  throw reportError(error, { op: 'auth.signInWithEmail' });
}

/** Revokes this device's refresh token on the server and clears stored tokens. */
export async function endSession(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw reportError(error, { op: 'auth.signOut' });
}
