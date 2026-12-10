import { ScrollView, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import { apiClient } from '@/src/services/api/client';

const ENDPOINTS = [
  '/auth/me',
  '/dashboard/summary',
  '/kyc/status',
  '/setup/progress',
  '/salary-account',
  '/wallets',
  '/transactions?limit=2',
];

// Hide anything that looks like a secret before showing it on screen.
function clean(_key: string, value: unknown) {
  return /token|password/i.test(_key) ? '[hidden]' : value;
}

function Block({ path }: { path: string }) {
  const { data, error, isLoading } = useQuery({
    queryKey: ['debug', path],
    queryFn: async () => (await apiClient.get(path)).data,
    retry: false,
  });

  let body = 'loading...';
  if (!isLoading) {
    body = error
      ? `ERROR ${(error as any).response?.status ?? ''} ${JSON.stringify((error as any).response?.data ?? (error as any).message)}`
      : JSON.stringify(data, clean, 2);
  }

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ color: '#2FA4F2', fontWeight: '700' }}>{path}</Text>
      <Text style={{ color: '#fff', fontSize: 11, fontFamily: 'monospace' }}>
        {body?.slice(0, 1500)}
      </Text>
    </View>
  );
}

export function DebugApi() {
  return (
    <ScrollView style={{ marginTop: 24 }} nestedScrollEnabled>
      {ENDPOINTS.map((p) => (
        <Block key={p} path={p} />
      ))}
    </ScrollView>
  );
}
