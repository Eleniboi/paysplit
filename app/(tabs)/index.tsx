import { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/src/services/api/client';

import { useAuth } from '@/src/features/authentication/context/AuthContext';
import { useDashboardSummary } from '@/src/features/dashboard/hooks/useDashboardSummary';
import { ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { formatNaira } from '@/src/utils/money';

const NEXT_STEP_LABEL: Record<string, string> = {
  kyc: 'Verify your identity to unlock your salary account.',
  salary_date: 'Set your expected salary date.',
  wallet: 'Create your first wallet.',
  beneficiary: 'Add a beneficiary.',
  split_rule: 'Create your first split rule.',
};

function greetingFor(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileLabel}>{label}</Text>
      <Text style={styles.tileValue}>{value}</Text>
      {hint ? <Text style={styles.tileHint}>{hint}</Text> : null}
    </View>
  );
}


function RecentActivity() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['transactions', 'recent'],
    queryFn: async () => {
      const d = (await apiClient.get('/transactions', { params: { limit: 5 } })).data;
      return (Array.isArray(d) ? d : (d?.data ?? [])) as any[];
    },
  });
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Recent activity</Text>
      {isLoading ? <Text style={styles.cardBody}>Loading…</Text>
        : error ? <Text style={styles.cardBody}>Could not load activity. Pull down to retry.</Text>
        : !data || data.length === 0 ? <Text style={styles.cardBody}>No activity yet. Salary credits and splits will appear here.</Text>
        : data.map((t) => (
            <View key={t.id} style={styles.rowBetween}>
              <Text style={styles.cardBody} numberOfLines={1}>{String(t.description ?? t.narration ?? t.type ?? 'Transaction')}</Text>
              <Text style={styles.cardTitle}>{formatNaira(Number(t.signedAmount ?? t.amount ?? 0))}</Text>
            </View>
          ))}
    </View>
  );
}

export default function DashboardScreen() {
  const { data, isLoading, error, refetch, isRefetching } = useDashboardSummary();
  const [now] = useState(() => new Date());

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (error || !data) {
    const message = axios.isAxiosError(error)
      ? getErrorMessage(error.response?.data?.message, error.message)
      : getErrorMessage(error instanceof Error ? error.message : undefined);
    return (
      <SafeAreaView style={styles.safeArea}>
        <ErrorView message={message} onRetry={() => refetch()} />
      </SafeAreaView>
    );
  }

  const { salaryAccount, onboarding } = data;
  const currentDate = now.toLocaleDateString('en-NG', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const nextSplitDate = data.nextSplitRun.date
    ? new Date(data.nextSplitRun.date).toLocaleDateString('en-NG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Not scheduled';
  const setupIncomplete = !onboarding.progress.setupCompleted || !onboarding.progress.kycCompleted;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => { void refetch(); }}
            tintColor={colors.brand.primary}
          />
        }
      >
        <View style={styles.header}>
  <View>
    <Text style={styles.greeting}>
      {greetingFor(now.getHours())}, {data.firstName}!
    </Text>
    <Text style={styles.date}>{currentDate}</Text>
  </View>

  <View style={styles.headerActions}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open settings"
      style={styles.headerButton}
      onPress={() => router.push('/settings' as never)}
    >
      <Text style={styles.headerButtonText}>⚙</Text>
    </Pressable>

    <View
      style={styles.bell}
      accessibilityLabel={`${data.unreadNotifications} unread notifications`}
    >
      <Text style={styles.bellText}>🔔</Text>
      {data.unreadNotifications > 0 && <View style={styles.dot} />}
    </View>
  </View>
</View>

        {setupIncomplete && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Complete your account setup</Text>
              <Text style={styles.percent}>{onboarding.progress.percent}%</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${onboarding.progress.percent}%` }]} />
            </View>
            <Text style={styles.cardBody}>
              {NEXT_STEP_LABEL[onboarding.nextStep] ?? 'Continue your setup.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              style={styles.primaryButton}
              onPress={() => router.push('/kyc')}
            >
              <Text style={styles.primaryText}>Continue</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Salary account</Text>
          {salaryAccount.status === 'active' ? (
            <>
              <Text style={styles.balance}>{formatNaira(salaryAccount.balance)}</Text>
              <Text style={styles.cardBody}>
                {salaryAccount.bankName} · {salaryAccount.accountNumber}
              </Text>
              <Text style={styles.tileHint}>{salaryAccount.accountName}</Text>
            </>
          ) : (
            <Text style={styles.cardBody}>
              {salaryAccount.status === 'pending'
                ? 'Your salary account is being created.'
                : salaryAccount.status === 'failed'
                  ? 'We could not create your salary account. Please contact support.'
                  : 'Your salary account is created after identity verification.'}
            </Text>
          )}
        </View>

        <View style={styles.grid}>
          <StatTile
            label="Split allocation"
            value={formatNaira(data.splitAllocation.amount)}
            hint={`${data.splitAllocation.activeRules} active rules`}
          />
          <StatTile
            label="Total in wallets"
            value={formatNaira(data.wallets.total)}
            hint={`${data.wallets.activeCount} wallets`}
          />
          <StatTile
            label="Next split run"
            value={nextSplitDate}
            hint={data.nextSplitRun.fundStatus === 'unavailable' ? 'Funds unavailable' : data.nextSplitRun.fundStatus}
          />
          <StatTile
            label="Remaining salary"
            value={formatNaira(data.partition.remaining)}
            hint={`${data.partition.remainingPercent}% left`}
          />
        </View>

        <RecentActivity />

        <View style={styles.actions}>
          <Pressable accessibilityRole="button" style={styles.exportButton} onPress={() => {}}>
            <Text style={styles.exportText}>Export ↗</Text>
          </Pressable>
          <Pressable accessibilityRole="button" style={styles.createButton} onPress={() => router.push('/create-wallet' as never)}>
            <Text style={styles.primaryText}>＋ Create Wallet</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerActions: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.sm,
},

headerButton: {
  width: 46,
  height: 46,
  borderRadius: radius.full,
  backgroundColor: '#172330',
  alignItems: 'center',
  justifyContent: 'center',
},

headerButtonText: {
  color: colors.text.inverse,
  fontSize: 22,
},
  safeArea: { flex: 1, backgroundColor: '#080D14' },
  scrollContent: { padding: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing['2xl'] },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  greeting: { color: colors.text.inverse, fontSize: 26, fontWeight: '700' },
  date: { color: '#AAB4C2', fontSize: 13, marginTop: spacing.sm },
  bell: { width: 46, height: 46, borderRadius: radius.full, backgroundColor: '#172330', alignItems: 'center', justifyContent: 'center' },
  bellText: { fontSize: 20 },
  dot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: radius.full, backgroundColor: colors.status.error },
  card: { backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', padding: spacing.lg, marginBottom: spacing.md, gap: spacing.sm },
  cardTitle: { color: colors.text.inverse, fontSize: 16, fontWeight: '700' },
  cardBody: { color: '#AAB4C2', fontSize: 14, lineHeight: 21 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  percent: { color: colors.brand.primary, fontWeight: '700' },
  track: { height: 8, borderRadius: radius.full, backgroundColor: '#1D2E3F', overflow: 'hidden' },
  fill: { height: 8, backgroundColor: colors.brand.primary },
  primaryButton: { minHeight: 48, borderRadius: radius.md, backgroundColor: colors.brand.primary, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  primaryText: { color: colors.text.inverse, fontSize: 14, fontWeight: '700' },
  balance: { color: colors.text.inverse, fontSize: 28, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: spacing.sm },
  tile: { width: '48%', marginBottom: spacing.md, backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', padding: spacing.md, gap: 4 },
  tileLabel: { color: '#8D9BAB', fontSize: 12 },
  tileValue: { color: colors.text.inverse, fontSize: 18, fontWeight: '700' },
  tileHint: { color: '#8D9BAB', fontSize: 12 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  exportButton: { flex: 1, minHeight: 54, borderRadius: radius.md, borderWidth: 1, borderColor: '#637487', alignItems: 'center', justifyContent: 'center' },
  exportText: { color: colors.text.inverse, fontSize: 14, fontWeight: '600' },
  createButton: { flex: 1.5, minHeight: 54, borderRadius: radius.md, backgroundColor: colors.brand.primary, alignItems: 'center', justifyContent: 'center' },
  devButton: { padding: spacing.md, borderRadius: radius.md, backgroundColor: '#8B2525', alignItems: 'center' },
});