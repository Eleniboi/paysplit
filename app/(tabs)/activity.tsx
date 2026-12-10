import { Alert, FlatList, Pressable, RefreshControl, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useMutation, useQuery } from '@tanstack/react-query';

import { txnApi, type Txn } from '@/src/features/transactions/api';
import { EmptyView, ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { formatNaira } from '@/src/utils/money';

const errText = (e: unknown) =>
  axios.isAxiosError(e)
    ? getErrorMessage(e.response?.data?.message, e.message)
    : getErrorMessage(e instanceof Error ? e.message : undefined);

const STATUS_COLOR: Record<string, string> = {
  success: colors.status.success,
  pending: colors.status.warning,
  failed: colors.status.error,
  reversed: colors.status.error,
};

function Row({ t }: { t: Txn }) {
  const amount = Number(t.signedAmount ?? t.amount ?? 0);
  const title = String(t.description ?? t.narration ?? t.type ?? 'Transaction');
  return (
    <Pressable
      accessibilityRole="button"
      style={styles.card}
      onPress={() => router.push({ pathname: '/transaction/[id]', params: { id: t.id } } as never)}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.name} numberOfLines={1}>{title}</Text>
        <Text style={styles.sub}>
          {t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
        </Text>
        <Text style={[styles.status, { color: STATUS_COLOR[t.status ?? ''] ?? '#AAB4C2' }]}>{t.status ?? ''}</Text>
      </View>
      <Text style={[styles.amount, amount < 0 ? { color: '#fff' } : { color: colors.status.success }]}>
        {formatNaira(amount)}
      </Text>
    </Pressable>
  );
}

export default function ActivityScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['transactions'],
    queryFn: txnApi.list,
  });

  const exportCsv = useMutation({
    mutationFn: txnApi.exportCsv,
    onSuccess: (csv) => { void Share.share({ title: 'PaySplit statement', message: csv }); },
    onError: (e) => Alert.alert('Could not export', errText(e)),
  });

  if (isLoading) return <SafeAreaView style={styles.safe}><LoadingView /></SafeAreaView>;
  if (error || !data) {
    return <SafeAreaView style={styles.safe}><ErrorView message={errText(error)} onRetry={() => { void refetch(); }} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
        <Pressable accessibilityRole="button" style={styles.export} disabled={exportCsv.isPending} onPress={() => exportCsv.mutate()}>
          <Text style={styles.exportText}>{exportCsv.isPending ? 'Preparing…' : 'Export CSV'}</Text>
        </Pressable>
      </View>
      <FlatList
        data={data}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => <Row t={item} />}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        initialNumToRender={12}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} tintColor={colors.brand.primary} />}
        ListEmptyComponent={<EmptyView title="No transactions yet" message="Salary credits and splits will show up here." />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D14' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  export: { minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: '#637487', justifyContent: 'center' },
  exportText: { color: '#fff', fontWeight: '600' },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', padding: spacing.md },
  name: { color: '#fff', fontSize: 15, fontWeight: '600' },
  sub: { color: '#8D9BAB', fontSize: 12 },
  status: { fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  amount: { fontSize: 16, fontWeight: '700' },
});
