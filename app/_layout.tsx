import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { useLangStore } from '@/stores/langStore';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTheme } from '@/hooks/useTheme';

export default function RootLayout(): React.JSX.Element {
  const [fontsLoaded] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  const themeHydrated = useThemeStore((s) => s.hydrated);
  const authHydrated = useAuthStore((s) => s.hydrated);
  const langHydrated = useLangStore((s) => s.hydrated);
  const { isDark, colors } = useTheme();

  React.useEffect(() => {
    void useThemeStore.getState().hydrate();
    void useAuthStore.getState().hydrate();
    void useLangStore.getState().hydrate();
  }, []);

  if (!fontsLoaded || !themeHydrated || !authHydrated || !langHydrated) {
    return <LoadingSpinner />;
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}
