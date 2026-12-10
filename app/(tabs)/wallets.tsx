import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

import { walletsApi, type Wallet } from '@/src/features/wallets/api';
import { EmptyView, ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { formatNaira } from '@/src/utils/money';

const HEX: Record<string, string> = {
  green: '#22A447', orange: '#F5582A', purple: '#8B3DF5', blue: '#4BA3F2',
  red: '#E5484D', yellow: '#F5B82A', teal: '#14B8A6', pink: '#EC4899',
};

function WalletCard({ wallet }: { wallet: Wallet }) {
  const balance = Number(wallet.balance ?? wallet.availableBalance ?? 0);
  const target = wallet.targetAmount ? Number(wallet.targetAmount) : null;
  const pct = target ? Math.min(100, Math.round((balance / target) * 100)) : null;
  const accent = HEX[wallet.accentColor ?? ''] ?? colors.brand.primary;

  return (
    <View style={[styles.card, { borderLeftColor: accent }]}>
      <Text style={styles.name}>{wallet.name}</Text>
      <Text style={styles.balance}>{formatNaira(balance)}</Text>
      {target !== null && (
        <>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${pct}%`, backgroundColor: accent }]} />
          </View>
          <Text style={styles.hint}>{pct}% of {formatNaira(target)}</Text>
        </>
      )}
    </View>
  );
}

export default function WalletsScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['wallets'],
    queryFn: walletsApi.list,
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
        <Text style={styles.title}>Wallets</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.add}
          onPress={() => router.push('/create-wallet' as never)}
        >
          <Text style={styles.addText}>＋ New</Text>
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, minHeight: 44, justifyContent: 'center' }}
        onPress={() => router.push('/beneficiaries' as never)}
      >
        <Text style={{ color: colors.brand.primary, fontWeight: '700' }}>Beneficiaries ›</Text>
      </Pressable>
      <FlatList
        data={data}
        keyExtractor={(w) => w.id}
        renderItem={({ item }) => <WalletCard wallet={item} />}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} tintColor={colors.brand.primary} />
        }
        ListEmptyComponent={
          <EmptyView
            title="No wallets yet"
            message="Create a wallet to set money aside for a goal."
            actionLabel="Create wallet"
            onAction={() => router.push('/create-wallet' as never)}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D14' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  add: { minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.md, backgroundColor: colors.brand.primary, justifyContent: 'center' },
  addText: { color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', borderLeftWidth: 5, padding: spacing.lg, gap: 6 },
  name: { color: '#AAB4C2', fontSize: 14 },
  balance: { color: '#fff', fontSize: 24, fontWeight: '700' },
  track: { height: 8, borderRadius: radius.full, backgroundColor: '#1D2E3F', overflow: 'hidden' },
  fill: { height: 8 },
  hint: { color: '#8D9BAB', fontSize: 12 },
});
