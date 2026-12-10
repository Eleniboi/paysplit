import { Stack } from 'expo-router';
import 'react-native-reanimated';
import { QueryClientProvider } from '@tanstack/react-query';

import { AuthProvider } from '@/src/features/authentication/context/AuthContext';
import { OfflineBanner } from '@/src/components/OfflineBanner';
import { queryClient } from '@/src/services/query/queryClient';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
        <OfflineBanner />
      </AuthProvider>
    </QueryClientProvider>
  );
}