import { useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import axios from 'axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { beneficiariesApi, type Bank } from '@/src/features/beneficiaries/api';
import { walletsApi } from '@/src/features/wallets/api';
import { ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';

const errText = (e: unknown) =>
  axios.isAxiosError(e)
    ? getErrorMessage(e.response?.data?.message, e.message)
    : getErrorMessage(e instanceof Error ? e.message : undefined);

export default function AddBeneficiaryScreen() {
  const qc = useQueryClient();

  const banks = useQuery({
    queryKey: ['banks'],
    queryFn: beneficiariesApi.banks,
    staleTime: 24 * 60 * 60 * 1000,
  });

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: walletsApi.categories,
    staleTime: Infinity,
  });

  const [bank, setBank] = useState<Bank | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [account, setAccount] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [narration, setNarration] = useState('');

  const ready = !!bank && /^\d{10}$/.test(account);

  // Account resolution happens only when the user taps Verify account.
  const lookup = useMutation({
    mutationFn: ({
      bankCode,
      accountNumber,
    }: {
      bankCode: string;
      accountNumber: string;
    }) => beneficiariesApi.resolve(bankCode, accountNumber),
    retry: false,
  });

  const create = useMutation({
    mutationFn: beneficiariesApi.create,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['beneficiaries'] });
      await qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] });
      router.back();
    },
    onError: (e) =>
      Alert.alert('Could not save beneficiary', errText(e)),
  });

  if (banks.isLoading || categories.isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (banks.error || categories.error || !banks.data || !categories.data) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorView
          message="Could not load the required beneficiary information. Check your connection and try again."
          onRetry={() => {
            void banks.refetch();
            void categories.refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const filtered = banks.data.filter((b) =>
    b.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function verifyAccount() {
    if (!bank || !/^\d{10}$/.test(account)) {
      return Alert.alert(
        'Check details',
        'Choose a bank and enter a valid 10-digit account number.',
      );
    }

    lookup.mutate({
      bankCode: bank.code,
      accountNumber: account,
    });
  }

  function save() {
    if (!bank || !ready) {
      return Alert.alert(
        'Check details',
        'Choose a bank and enter a 10-digit account number.',
      );
    }

    if (!lookup.data) {
      return Alert.alert(
        'Account not confirmed',
        'Verify the account before saving.',
      );
    }

    if (!categoryId) {
      return Alert.alert('Category required', 'Pick a category.');
    }

    create.mutate({
      bankCode: bank.code,
      accountNumber: account,
      categoryId,
      narration: narration.trim() || undefined,
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
        >
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>

        <Text style={styles.title}>Add beneficiary</Text>

        <Text style={styles.label}>Bank</Text>

        <Pressable
          style={styles.input}
          accessibilityRole="button"
          onPress={() => setPickerOpen(true)}
        >
          <Text
            style={{
              color: bank ? '#fff' : colors.text.muted,
              fontSize: 16,
            }}
          >
            {bank ? bank.name : 'Select bank'}
          </Text>
        </Pressable>

        <Text style={styles.label}>Account number</Text>

        <TextInput
          style={styles.input}
          value={account}
          onChangeText={(t) => {
            setAccount(t.replace(/\D/g, '').slice(0, 10));
            lookup.reset();
          }}
          keyboardType="number-pad"
          placeholder="10 digits"
          placeholderTextColor={colors.text.muted}
          maxLength={10}
        />

        {ready && (
          <Pressable
            accessibilityRole="button"
            disabled={lookup.isPending}
            onPress={verifyAccount}
            style={[
              styles.verifyButton,
              lookup.isPending && { opacity: 0.6 },
            ]}
          >
            {lookup.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Verify account</Text>
            )}
          </Pressable>
        )}

        {lookup.data && (
          <View style={styles.lookup} accessibilityLiveRegion="polite">
            <Text style={styles.ok}>
              ✓ {lookup.data.accountName}
            </Text>
          </View>
        )}

        {lookup.error && (
          <View style={styles.lookup} accessibilityLiveRegion="polite">
            <View style={{ gap: spacing.sm }}>
              <Text style={styles.bad}>
                {errText(lookup.error)}
              </Text>

              {/kyc/i.test(errText(lookup.error)) && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => router.push('/kyc' as never)}
                >
                  <Text
                    style={{
                      color: colors.brand.primary,
                      fontWeight: '700',
                    }}
                  >
                    Verify identity ›
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        <Text style={styles.label}>Category</Text>

        <View style={styles.chips}>
          {categories.data.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCategoryId(c.id)}
              accessibilityRole="button"
              style={[
                styles.chip,
                categoryId === c.id && styles.chipOn,
              ]}
            >
              <Text style={styles.chipText}>{c.name}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Narration (optional)</Text>

        <TextInput
          style={styles.input}
          value={narration}
          onChangeText={setNarration}
          placeholder="e.g. Monthly support"
          placeholderTextColor={colors.text.muted}
        />

        <Pressable
          accessibilityRole="button"
          disabled={create.isPending}
          onPress={save}
          style={[
            styles.button,
            create.isPending && { opacity: 0.6 },
          ]}
        >
          {create.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Save beneficiary</Text>
          )}
        </Pressable>
      </ScrollView>

      <Modal
        visible={pickerOpen}
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
      >
        <SafeAreaView style={styles.safe}>
          <View
            style={{
              padding: spacing.lg,
              gap: spacing.md,
              flex: 1,
            }}
          >
            <Pressable
              onPress={() => setPickerOpen(false)}
              accessibilityRole="button"
            >
              <Text style={styles.back}>Close</Text>
            </Pressable>

            <TextInput
              style={styles.input}
              value={search}
              onChangeText={setSearch}
              placeholder="Search banks"
              placeholderTextColor={colors.text.muted}
              autoFocus
            />

            <FlatList
              data={filtered}
              keyExtractor={(b) => b.code}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={20}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  style={styles.bankRow}
                  onPress={() => {
                    setBank(item);
                    lookup.reset();
                    setPickerOpen(false);
                    setSearch('');
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 15 }}>
                    {item.name}
                  </Text>
                </Pressable>
              )}
              ListEmptyComponent={
                <Text style={styles.hint}>
                  No banks match your search.
                </Text>
              }
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D14' },
  content: { padding: spacing.lg, gap: spacing.md },
  back: { color: colors.brand.primary, fontSize: 16 },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  label: { color: '#fff', fontSize: 14, fontWeight: '600' },
  input: {
    backgroundColor: '#101D2A',
    borderWidth: 1,
    borderColor: '#23394D',
    borderRadius: radius.md,
    color: '#fff',
    padding: spacing.md,
    fontSize: 16,
    minHeight: 52,
    justifyContent: 'center',
  },
  lookup: { minHeight: 28, justifyContent: 'center' },
  ok: { color: colors.status.success, fontWeight: '700', fontSize: 15 },
  bad: { color: colors.status.error, fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: '#23394D',
    justifyContent: 'center',
  },
  chipOn: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  chipText: { color: '#fff', fontWeight: '600' },
  bankRow: {
    minHeight: 48,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#172330',
  },
  hint: {
    color: '#8D9BAB',
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  verifyButton: {
    minHeight: 48,
    borderRadius: radius.md,
    backgroundColor: '#172330',
    borderWidth: 1,
    borderColor: '#23394D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});