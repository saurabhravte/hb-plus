import { Slot } from 'expo-router';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { LiveDataProvider } from '@/features/dashboard/state/LiveDataProvider';
import { WebShell } from '@/features/shell/WebShell';

/** Web signed-in area: sidebar (desktop) or drawer (narrow) around the page. */
export default function AppLayout() {
  return (
    <RequireAuth>
      <LiveDataProvider>
        <WebShell>
          <Slot />
        </WebShell>
      </LiveDataProvider>
    </RequireAuth>
  );
}
