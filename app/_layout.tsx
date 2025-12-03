import '@/global.css';
import { useAuthStore } from '@/lib/store/auth.store';
import { NAV_THEME } from '@/lib/theme';
import { NavigationContainer, ThemeProvider } from '@react-navigation/native';
import { PortalHost } from '@rn-primitives/portal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import ToastManager from 'toastify-react-native';
import ToggleTheme from '@/components/molecules/theme-toggle';
import LoadingOverlay from '@/components/molecules/loading-overlay';
import { View, Text } from 'react-native';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryClient, asyncStoragePersister } from '@/lib/config/query-client.config';
import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { WifiOff } from 'lucide-react-native';

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const { isLoggedIn, hasCompletedOnboarding } = useAuthStore();
  const [isOnline, setIsOnline] = useState(true);

  // Monitor network status
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: asyncStoragePersister,
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        buster: 'v1', // Change this to clear all cache
      }}>
      <ThemeProvider value={NAV_THEME[colorScheme ?? 'light']}>
        <View className={colorScheme ?? 'light'} style={{ flex: 1 }}>
          <>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />

            {/* Offline Indicator */}
            {!isOnline && (
              <View className="bg-yellow-500 px-4 py-2">
                <View className="flex-row items-center justify-center gap-2">
                  <WifiOff size={16} color="white" />
                  <Text className="text-sm font-medium text-white">
                    You're offline. Showing cached content.
                  </Text>
                </View>
              </View>
            )}

            <Stack
              screenOptions={{
                headerRight: () => <ToggleTheme />,
              }}>
              <Stack.Protected guard={!!isLoggedIn}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              </Stack.Protected>
              <Stack.Protected guard={!isLoggedIn && !!hasCompletedOnboarding}>
                <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              </Stack.Protected>
              <Stack.Protected guard={!hasCompletedOnboarding}>
                <Stack.Screen name="onboarding" options={{ headerShown: false }} />
              </Stack.Protected>
            </Stack>
            <LoadingOverlay />
            <ToastManager />
            <PortalHost />
          </>
        </View>
      </ThemeProvider>
    </PersistQueryClientProvider>
  );
}
