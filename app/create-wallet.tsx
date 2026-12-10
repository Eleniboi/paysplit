import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { walletsApi } from '@/src/features/wallets/api';
import { ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { nairaToKobo } from '@/src/utils/money';

export default function CreateWalletScreen() {
  const qc = useQueryClient();
  const categories = useQuery({ queryKey: ['categories'], queryFn: walletsApi.categories, staleTime: Infinity });
  const palette = useQuery({ queryKey: ['accent-colors'], queryFn: walletsApi.colors, staleTime: Infinity });

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [accent, setAccent] = useState<string | null>(null);
  const [target, setTarget] = useState('');

  const create = useMutation({
    mutationFn: walletsApi.create,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['wallets'] });
      await qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] });
      router.back();
    },
    onError: (e) =>
      Alert.alert(
        'Could not create wallet',
        axios.isAxiosError(e)
          ? getErrorMessage(e.response?.data?.message, e.message)
          : getErrorMessage(e instanceof Error ? e.message : undefined),
      ),
  });

  if (categories.isLoading || palette.isLoading) return <SafeAreaView style={styles.safe}><LoadingView /></SafeAreaView>;
  if (categories.error || palette.error || !categories.data || !palette.data) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorView message="Could not load wallet options." onRetry={() => { void categories.refetch(); void palette.refetch(); }} />
      </SafeAreaView>
    );
  }

  function submit() {
    if (!name.trim()) return Alert.alert('Name required', 'Give your wallet a name.');
    if (!categoryId) return Alert.alert('Category required', 'Pick a category.');
    const color = accent ?? palette.data![0].key;
    const kobo = target.trim() ? nairaToKobo(target) : null;
    if (target.trim() && (!kobo || kobo <= 0)) return Alert.alert('Invalid target', 'Enter a positive amount, or leave it empty.');
    create.mutate({ name: name.trim(), categoryId, accentColor: color, targetAmount: kobo });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={styles.back}>‹ Back</Text></Pressable>
        <Text style={styles.title}>Create wallet</Text>

        <Text style={styles.label}>Wallet name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Children school fees" placeholderTextColor={colors.text.muted} />

        <Text style={styles.label}>Category</Text>
        <View style={styles.chips}>
          {categories.data.map((c) => (
            <Pressable key={c.id} onPress={() => setCategoryId(c.id)} accessibilityRole="button"
              style={[styles.chip, categoryId === c.id && styles.chipOn]}>
              <Text style={styles.chipText}>{c.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Colour</Text>
        <View style={styles.chips}>
          {palette.data.map((c) => (
            <Pressable key={c.key} onPress={() => setAccent(c.key)} accessibilityRole="button" accessibilityLabel={c.key}
              style={[styles.swatch, { backgroundColor: c.hex }, (accent ?? palette.data![0].key) === c.key && styles.swatchOn]} />
          ))}
        </View>

        <Text style={styles.label}>Target amount (₦, optional)</Text>
        <TextInput style={styles.input} value={target} onChangeText={setTarget} keyboardType="decimal-pad" placeholder="e.g. 1500000" placeholderTextColor={colors.text.muted} />
        <Text style={styles.hint}>A target only tracks progress. It doesn't lock your money.</Text>

        <Pressable accessibilityRole="button" disabled={create.isPending} onPress={submit}
          style={[styles.button, create.isPending && { opacity: 0.6 }]}>
          {create.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save wallet</Text>}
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
  input: { backgroundColor: '#101D2A', borderWidth: 1, borderColor: '#23394D', borderRadius: radius.md, color: '#fff', padding: spacing.md, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.full, borderWidth: 1, borderColor: '#23394D', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.brand.primary, borderColor: colors.brand.primary },
  chipText: { color: '#fff', fontWeight: '600' },
  swatch: { width: 44, height: 44, borderRadius: radius.full, borderWidth: 2, borderColor: 'transparent' },
  swatchOn: { borderColor: '#fff' },
  hint: { color: '#8D9BAB', fontSize: 12 },
  button: { minHeight: 52, borderRadius: radius.md, backgroundColor: colors.brand.primary, alignItems: 'center', justifyContent: 'center', marginTop: spacing.md },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
