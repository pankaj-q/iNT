import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { PrivacyConsent } from '@/components/privacy-consent';
import { useThemePreference } from '@/hooks/use-theme-preference';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { isDark } = useThemePreference();

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <PrivacyConsent />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)/login" options={{ presentation: 'modal' }} />
        <Stack.Screen name="(auth)/register" options={{ presentation: 'modal' }} />
        <Stack.Screen
          name="shop/[id]"
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen name="privacy" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </ThemeProvider>
  );
}
