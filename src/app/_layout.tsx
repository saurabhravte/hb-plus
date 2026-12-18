import '@/lib/polyfills'; // must stay first (empty on web)

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ToastProvider } from '@/components/feedback/toast';
import { configError } from '@/config/env';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { FONT_ASSETS } from '@/theme/fonts';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { useTheme } from '@/theme/theme-context';

// Any error thrown while rendering a screen lands in this boundary.
export { RootErrorBoundary as ErrorBoundary } from '@/components/feedback/RootErrorBoundary';

function RootStack() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}

/**
 * Root of the app on iOS, Android and web. Route protection lives in the
 * group layouts: (auth) is for signed-out users, (app) for signed-in users.
 */
export default function RootLayout() {
  // Manrope is bundled in assets/fonts; render nothing until it is ready (splash stays up).
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  if (!fontsLoaded && !fontError) return null;

  if (configError) {
    return (
      <SafeAreaProvider>
        <ThemeProvider>
          <ErrorState error={configError} fill />
        </ThemeProvider>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <RootStack />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
