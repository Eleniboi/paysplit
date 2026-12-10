import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { METHOD_FIXED, rulesApi, type SplitRule } from '@/src/features/split-rules/api';
import { EmptyView, ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { formatNaira } from '@/src/utils/money';

const errText = (e: unknown) =>
  axios.isAxiosError(e)
    ? getErrorMessage(e.response?.data?.message, e.message)
    : getErrorMessage(e instanceof Error ? e.message : undefined);

function RuleRow({ rule }: { rule: SplitRule }) {
  const amount = rule.method === METHOD_FIXED ? formatNaira(rule.value) : `${rule.value}%`;
  return (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.name}>{rule.name}</Text>
        <Text style={styles.badge}>P{rule.priority}</Text>
      </View>
      <Text style={styles.amount}>{amount}</Text>
      <Text style={styles.sub}>
        {rule.destinationName ? `${rule.destinationName} · ` : ''}
        {rule.status ?? 'Status unavailable'}
      </Text>
    </View>
  );
}

export default function RulesScreen() {
  const qc = useQueryClient();
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['split-rules'],
    queryFn: rulesApi.list,
  });

  const run = useMutation({
    mutationFn: rulesApi.runNow,
    onSuccess: async () => {
      Alert.alert('Split started', 'Your active rules are being applied. Check Activity for results.');
      await qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] });
      await qc.invalidateQueries({ queryKey: ['wallets'] });
      await qc.invalidateQueries({ queryKey: ['transactions'] });
    },
    onError: (e) => Alert.alert('Could not run split', errText(e)),
  });

  if (isLoading) return <SafeAreaView style={styles.safe}><LoadingView /></SafeAreaView>;
  if (error || !data) {
    return <SafeAreaView style={styles.safe}><ErrorView message={errText(error)} onRetry={() => { void refetch(); }} /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Split rules</Text>
        <Pressable accessibilityRole="button" style={styles.add} onPress={() => router.push('/create-rule' as never)}>
          <Text style={styles.addText}>＋ New</Text>
        </Pressable>
      </View>

      {data.some((rule) => rule.status === 'active') && (
        <Pressable
          accessibilityRole="button"
          disabled={run.isPending}
          style={[styles.runButton, run.isPending && { opacity: 0.6 }]}
          onPress={() =>
            Alert.alert('Run split now?', 'This will ask PaySplit to distribute your eligible available salary funds according to your active rules. Only proceed if you are ready to initiate a real split.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Run now', onPress: () => run.mutate() },
            ])
          }
        >
          <Text style={styles.addText}>{run.isPending ? 'Running…' : 'Run now'}</Text>
        </Pressable>
      )}

      <FlatList
        data={data}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <RuleRow rule={item} />}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { void refetch(); }} tintColor={colors.brand.primary} />}
        ListEmptyComponent={
          <EmptyView
            title="No split rules yet"
            message="Rules decide where each salary goes, in priority order."
            actionLabel="Create a rule"
            onAction={() => router.push('/create-rule' as never)}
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
  runButton: { marginHorizontal: spacing.lg, marginTop: spacing.md, minHeight: 48, borderRadius: radius.md, backgroundColor: '#172330', borderWidth: 1, borderColor: colors.brand.primary, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', padding: spacing.lg, gap: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { color: '#fff', fontSize: 16, fontWeight: '700', flexShrink: 1 },
  badge: { color: colors.brand.primary, fontWeight: '700' },
  amount: { color: '#fff', fontSize: 22, fontWeight: '700' },
  sub: { color: '#AAB4C2', fontSize: 13 },
});
