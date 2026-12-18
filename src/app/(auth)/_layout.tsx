import { Slot } from 'expo-router';
import { RequireGuest } from '@/features/auth/RequireAuth';

/** Screens for signed-out users. Signed-in users are sent to the dashboard. */
export default function AuthLayout() {
  return (
    <RequireGuest>
      <Slot />
    </RequireGuest>
  );
}
