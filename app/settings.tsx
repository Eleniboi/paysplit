import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/src/features/authentication/context/AuthContext';
import { apiClient } from '@/src/services/api/client';
import { ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';

const KEYS = [
  ['salaryReceived', 'Salary received'],
  ['splitCompleted', 'Split completed'],
  ['transferUpdates', 'Transfer updates'],
  ['accountUpdates', 'Account updates'],
] as const;

const errText = (e: unknown) =>
  axios.isAxiosError(e)
    ? getErrorMessage(e.response?.data?.message, e.message)
    : getErrorMessage(e instanceof Error ? e.message : undefined);

export default function SettingsScreen() {
  const qc = useQueryClient();
  const { logout } = useAuth();

  const me = useQuery({ queryKey: ['me'], queryFn: async () => (await apiClient.get('/auth/me')).data });
  const prefs = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: async () => (await apiClient.get('/users/me/notification-preferences')).data,
  });

  const save = useMutation({
    mutationFn: (email: Record<string, boolean>) => apiClient.put('/users/me/notification-preferences', { email }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notification-preferences'] }),
    onError: (e) => Alert.alert('Could not save', errText(e)),
  });

  if (me.isLoading || prefs.isLoading) return <SafeAreaView style={styles.safe}><LoadingView /></SafeAreaView>;
  if (me.error || prefs.error || !me.data) {
    return <SafeAreaView style={styles.safe}><ErrorView message={errText(me.error ?? prefs.error)} onRetry={() => { void me.refetch(); void prefs.refetch(); }} /></SafeAreaView>;
  }

  const user = me.data.user;
  const email: Record<string, boolean> = prefs.data?.email ?? {};

  function confirmLogout() {
    Alert.alert('Sign out of PaySplit?', 'This signs you out on all your devices.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          try { await logout(); } finally { qc.clear(); router.replace('/(auth)/login'); }
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={styles.back}>‹ Back</Text></Pressable>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.card}>
          <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
          <Text style={styles.sub}>{user.email}</Text>
          <Text style={styles.sub}>Verification: {String(user.kycStatus).replace(/_/g, ' ')}</Text>
        </View>

        <Text style={styles.section}>Email notifications</Text>
        <View style={styles.card}>
          {KEYS.map(([key, label]) => (
            <View key={key} style={styles.switchRow}>
              <Text style={styles.name}>{label}</Text>
              <Switch
                accessibilityLabel={label}
                value={!!email[key]}
                onValueChange={(v) => save.mutate({ ...email, [key]: v })}
                trackColor={{ true: colors.brand.primary }}
              />
            </View>
          ))}
        </View>

        <Pressable accessibilityRole="button" style={styles.logout} onPress={confirmLogout}>
          <Text style={styles.logoutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D14' },
  content: { padding: spacing.lg, gap: spacing.md },
  back: { color: colors.brand.primary, fontSize: 16 },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  section: { color: '#AAB4C2', fontSize: 13, fontWeight: '600', marginTop: spacing.sm },
  card: { backgroundColor: '#101D2A', borderRadius: radius.lg, borderWidth: 1, borderColor: '#23394D', padding: spacing.lg, gap: spacing.md },
  name: { color: '#fff', fontSize: 16, fontWeight: '600' },
  sub: { color: '#AAB4C2', fontSize: 13 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  logout: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.status.error, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md },
  logoutText: { color: colors.status.error, fontWeight: '700', fontSize: 15 },
});
