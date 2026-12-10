import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

import { beneficiariesApi, type Beneficiary } from '@/src/features/beneficiaries/api';
import { EmptyView, ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';

function Row({ b }: { b: Beneficiary }) {
  const acct = b.maskedAccountNumber ?? (b.accountNumber ? `••••${String(b.accountNumber).slice(-4)}` : '');
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{b.accountName ?? 'Beneficiary'}</Text>
      <Text style={styles.sub}>{[b.bankName, acct].filter(Boolean).join(' · ')}</Text>
      {b.status === 'paused' && <Text style={styles.paused}>Paused</Text>}
    </View>
  );
}

export default function BeneficiariesScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['beneficiaries'],
    queryFn: beneficiariesApi.list,
  });

  if (isLoading) return <SafeAreaView style={styles.safe}><LoadingView /></SafeAreaView>;
  if (error || !data) {
    const msg = axios.isAxiosError(error)
      ? getErrorMessage(error.response?.data?.message, error.message)
      : getErrorMessage(error instanceof Error ? error.message : undefined);
    return <SafeAreaView style={styles.safe}><ErrorView message={msg} onRetry={() => { void refetch(); }} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={styles.back}>‹ Back</Text></Pressable>
        <Pressable accessibilityRole="button" style={styles.add} onPress={() => router.push('/add-beneficiary' as never)}>
          <Text style={styles.addText}>＋ Add</Text>
        </Pressable>
      </View>
      <Text style={styles.title}>Beneficiaries</Text>
      <FlatList
        data={data}
        keyExtractor={(b) => b.id}
        renderItem={({ item }) => <Row b={item} />}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} tintColor={colors.brand.primary} />}
        ListEmptyComponent={
          <EmptyView
            title="No beneficiaries yet"
            message="Save the people or accounts you send money to regularly."
            actionLabel="Add beneficiary"
            onAction={() => router.push('/add-beneficiary' as never)}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D14' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  back: { color: colors.brand.primary, fontSize: 16 },
  title: { color: '#fff', fontSize: 26, fontWeight: '700', paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  add: { minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.brand.primary, justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', padding: spacing.lg, gap: 4 },
  name: { color: '#fff', fontSize: 16, fontWeight: '700' },
  sub: { color: '#AAB4C2', fontSize: 13 },
  paused: { color: colors.status.warning, fontSize: 12, fontWeight: '600' },
});
