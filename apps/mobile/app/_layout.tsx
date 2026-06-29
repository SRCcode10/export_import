import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthSessionProvider, useAuthSession } from '@/utils/auth-session';
import { TrpcProvider } from '@/utils/trpc';

function AuthenticatedNavigator() {
  const { session, isPending } = useAuthSession();
  const segments = useSegments();
  const isAuthRoute = segments[0] === '(auth)';

  useEffect(() => {
    if (isPending) return;

    if (!session && !isAuthRoute) {
      router.replace('/(auth)/login');
    } else if (session && isAuthRoute) {
      router.replace('/(tabs)');
    }
  }, [isAuthRoute, isPending, session]);

  if (isPending) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <TrpcProvider>
      <AuthSessionProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AuthenticatedNavigator />
          <StatusBar style="auto" />
        </ThemeProvider>
      </AuthSessionProvider>
    </TrpcProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
