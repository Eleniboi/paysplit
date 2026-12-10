import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { METHOD_FIXED, METHOD_PERCENT, rulesApi } from '@/src/features/split-rules/api';
import { walletsApi } from '@/src/features/wallets/api';
import { beneficiariesApi } from '@/src/features/beneficiaries/api';
import { ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { nairaToKobo } from '@/src/utils/money';

const errText = (e: unknown) =>
  axios.isAxiosError(e)
    ? getErrorMessage(e.response?.data?.message, e.message)
    : getErrorMessage(e instanceof Error ? e.message : undefined);

export default function CreateRuleScreen() {
  const qc = useQueryClient();
  const wallets = useQuery({ queryKey: ['wallets'], queryFn: walletsApi.list });
  const benes = useQuery({ queryKey: ['beneficiaries'], queryFn: beneficiariesApi.list });

  const [name, setName] = useState('');
  const [type, setType] = useState<'wallet' | 'beneficiary'>('wallet');
  const [destId, setDestId] = useState<string | null>(null);
  const [method, setMethod] = useState<string>(METHOD_FIXED);
  const [value, setValue] = useState('');
  const [priority, setPriority] = useState(1);

  const create = useMutation({
    mutationFn: rulesApi.create,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['split-rules'] });
      await qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] });
      router.back();
    },
    onError: (e) => Alert.alert('Could not save rule', errText(e)),
  });

  if (wallets.isLoading || benes.isLoading) return <SafeAreaView style={styles.safe}><LoadingView /></SafeAreaView>;
  if (wallets.error || benes.error) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorView message={errText(wallets.error ?? benes.error)} onRetry={() => { void wallets.refetch(); void benes.refetch(); }} />
      </SafeAreaView>
    );
  }

  const options =
    type === 'wallet'
      ? (wallets.data ?? []).map((w) => ({ id: w.id, label: w.name }))
      : (benes.data ?? []).map((b) => ({ id: b.id, label: String(b.accountName ?? 'Beneficiary') }));

  function submit() {
    if (!name.trim()) return Alert.alert('Name required', 'Give the rule a name.');
    if (!destId) return Alert.alert('Destination required', `Choose a ${type}.`);
    const normalizedValue = value.replace(/,/g, '').trim();
const num = Number(normalizedValue);

if (!normalizedValue || !Number.isFinite(num) || num <= 0) {
  return Alert.alert('Invalid value', 'Enter a valid amount greater than zero.');
}

if (method === METHOD_PERCENT && num > 100) {
  return Alert.alert('Invalid percentage', 'A percentage cannot exceed 100%.');
}

if (method === METHOD_FIXED && !Number.isSafeInteger(nairaToKobo(normalizedValue))) {
  return Alert.alert('Invalid amount', 'Enter a valid naira amount with no more than two decimal places.');
}

    create.mutate({
      name: name.trim(),
      priority,
      destinationType: type,
      ...(type === 'wallet' ? { walletId: destId } : { beneficiaryId: destId }),
      method,
      value: method === METHOD_FIXED ? nairaToKobo(value) : num,
      status: 'active',
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={styles.back}>‹ Back</Text></Pressable>
        <Text style={styles.title}>New split rule</Text>

        <Text style={styles.label}>Rule name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Emergency fund" placeholderTextColor={colors.text.muted} />

        <Text style={styles.label}>Send to</Text>
        <View style={styles.chips}>
          {(['wallet', 'beneficiary'] as const).map((t) => (
            <Pressable key={t} accessibilityRole="button" onPress={() => { setType(t); setDestId(null); }}
              style={[styles.chip, type === t && styles.chipOn]}>
              <Text style={styles.chipText}>{t === 'wallet' ? 'Wallet' : 'Beneficiary'}</Text>
            </Pressable>
          ))}
        </View>

        {options.length === 0 ? (
          <Text style={styles.hint}>No {type}s yet. Create one first.</Text>
        ) : (
          <View style={styles.chips}>
            {options.map((o) => (
              <Pressable key={o.id} accessibilityRole="button" onPress={() => setDestId(o.id)}
                style={[styles.chip, destId === o.id && styles.chipOn]}>
                <Text style={styles.chipText}>{o.label}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.label}>Allocation</Text>
        <View style={styles.chips}>
          {[[METHOD_FIXED, 'Fixed amount'], [METHOD_PERCENT, 'Percentage']].map(([m, label]) => (
            <Pressable key={m} accessibilityRole="button" onPress={() => setMethod(m)}
              style={[styles.chip, method === m && styles.chipOn]}>
              <Text style={styles.chipText}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={setValue}
          keyboardType="decimal-pad"
          placeholder={method === METHOD_FIXED ? 'Amount in ₦, e.g. 50000' : 'Percent, e.g. 10'}
          placeholderTextColor={colors.text.muted}
        />

        <Text style={styles.label}>Priority (1 runs first, 10 last)</Text>
        <View style={styles.chips}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((p) => (
            <Pressable key={p} accessibilityRole="button" onPress={() => setPriority(p)}
              style={[styles.num, priority === p && styles.chipOn]}>
              <Text style={styles.chipText}>{p}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.review}>
          <Text style={styles.hint}>
            Review: send {method === METHOD_FIXED ? `₦${value || '0'}` : `${value || '0'}%`} to{' '}
            {options.find((o) => o.id === destId)?.label ?? '…'} at priority {priority}.
          </Text>
        </View>

        <Pressable accessibilityRole="button" disabled={create.isPending} onPress={submit}
          style={[styles.button, create.isPending && { opacity: 0.6 }]}>
          {create.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Activate rule</Text>}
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
  label: { color: '#fff', fontSize: 14, fontWeight: '600' },
  input: { backgroundColor: '#101D2A', borderWidth: 1, borderColor: '#23394D', borderRadius: radius.md, color: '#fff', padding: spacing.md, fontSize: 16, minHeight: 52 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.full, borderWidth: 1, borderColor: '#23394D', justifyContent: 'center' },
  num: { width: 44, height: 44, borderRadius: radius.full, borderWidth: 1, borderColor: '#23394D', alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.brand.primary, borderColor: colors.brand.primary },
  chipText: { color: '#fff', fontWeight: '600' },
  hint: { color: '#AAB4C2', fontSize: 13, lineHeight: 19 },
  review: { backgroundColor: '#101D2A', borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: '#23394D' },
  button: { minHeight: 52, borderRadius: radius.md, backgroundColor: colors.brand.primary, alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
