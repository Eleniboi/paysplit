import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

import { txnApi } from '@/src/features/transactions/api';
import { ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { formatNaira } from '@/src/utils/money';

const isMoneyKey = (k: string) => /amount|fee|balance/i.test(k);
const isDateKey = (k: string) => /At$|date/i.test(k);

export default function TransactionDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['transaction', id],
    queryFn: () => txnApi.detail(String(id)),
    enabled: !!id,
  });

  if (isLoading) return <SafeAreaView style={styles.safe}><LoadingView /></SafeAreaView>;
  if (error || !data) {
    const msg = axios.isAxiosError(error)
      ? getErrorMessage(error.response?.data?.message, error.message)
      : getErrorMessage(error instanceof Error ? error.message : undefined);
    return <SafeAreaView style={styles.safe}><ErrorView message={msg} onRetry={() => { void refetch(); }} /></SafeAreaView>;
  }

  // Receipt-style list of every scalar field the API returns.
  const rows = Object.entries(data).filter(([, v]) => v !== null && typeof v !== 'object');

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={styles.back}>‹ Back</Text></Pressable>
        <Text style={styles.title}>Transaction details</Text>
        <View style={styles.card}>
          {rows.map(([k, v]) => (
            <View key={k} style={styles.row}>
              <Text style={styles.key}>{k.replace(/([A-Z])/g, ' $1').toLowerCase()}</Text>
              <Text style={styles.val}>
                {isMoneyKey(k) && typeof v === 'number'
                  ? formatNaira(v)
                  : isDateKey(k) && typeof v === 'string'
                    ? new Date(v).toLocaleString('en-NG')
                    : String(v)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D14' },
  content: { padding: spacing.lg, gap: spacing.md },
  back: { color: colors.brand.primary, fontSize: 16 },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  card: { backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', padding: spacing.lg, gap: spacing.md },
  row: { gap: 2 },
  key: { color: '#8D9BAB', fontSize: 12, textTransform: 'capitalize' },
  val: { color: '#fff', fontSize: 15 },
});
