import { useState } from 'react';
import {
  ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { kycApi, type Country } from '@/src/features/kyc/api';
import { ErrorView, LoadingView } from '@/src/components/StateViews';
import { colors, radius, spacing } from '@/src/constants/theme';
import { getErrorMessage } from '@/src/utils/getErrorMessage';

function errText(e: unknown) {
  return axios.isAxiosError(e)
    ? getErrorMessage(e.response?.data?.message, e.message)
    : getErrorMessage(e instanceof Error ? e.message : undefined);
}

function Button({
  label,
  onPress,
  busy,
  secondary,
  disabled,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy || disabled}
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.secondary,
        (busy || disabled) && { opacity: 0.6 },
      ]}
    >
      {busy
        ? <ActivityIndicator color="#fff" />
        : <Text style={styles.buttonText}>{label}</Text>}
    </Pressable>
  );
}

async function takePhoto(front = false) {
  const perm = await ImagePicker.requestCameraPermissionsAsync();

  if (!perm.granted) {
    Alert.alert('Camera permission needed', 'Allow camera access to continue.');
    return null;
  }

  const res = await ImagePicker.launchCameraAsync({
    quality: 0.5,
    cameraType: front
      ? ImagePicker.CameraType.front
      : ImagePicker.CameraType.back,
  });

  return res.canceled ? null : res.assets[0].uri;
}

export default function KycScreen() {
  const qc = useQueryClient();

  const status = useQuery({
    queryKey: ['kyc', 'status'],
    queryFn: kycApi.status,
  });

  const countries = useQuery({
    queryKey: ['kyc', 'countries'],
    queryFn: kycApi.countries,
    staleTime: Infinity,
  });

  const [country, setCountry] = useState<Country | null>(null);
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState<'bvn' | 'nin'>('bvn');
  const [idNumber, setIdNumber] = useState('');
  const [docType, setDocType] = useState('passport');
  const [front, setFront] = useState<string | null>(null);
  const [back, setBack] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status.isLoading || countries.isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <LoadingView />
      </SafeAreaView>
    );
  }

  if (status.error || countries.error || !status.data || !countries.data) {
    return (
      <SafeAreaView style={styles.safe}>
        <ErrorView
          message={errText(status.error ?? countries.error)}
          onRetry={() => {
            void status.refetch();
            void countries.refetch();
          }}
        />
      </SafeAreaView>
    );
  }

  const step: string = status.data.currentStep;
  const kycStatus: string = status.data.kycStatus;

  const savedCode: string | null =
    status.data.steps?.profile?.countryCode ?? null;

  const attemptsRemaining =
    status.data.steps?.identity?.attemptsRemaining;

  const active =
    country ?? countries.data.find((c) => c.code === savedCode) ?? null;

  const isNigeria = active?.region === 'nigeria';

  async function run(task: () => Promise<unknown>) {
    setBusy(true);

    try {
      await task();

      await qc.invalidateQueries({ queryKey: ['kyc', 'status'] });
      await qc.invalidateQueries({ queryKey: ['dashboard', 'summary'] });
    } catch (e) {
      Alert.alert('Could not continue', errText(e));
    } finally {
      setBusy(false);
    }
  }

  const done =
    kycStatus === 'approved' ||
    step === 'completed' ||
    step === 'done';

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

        <Text style={styles.title}>Verify your identity</Text>

        <Text style={styles.sub}>
          Status: {kycStatus.replace(/_/g, ' ')}
        </Text>

        {done ? (
          <>
            <Text style={styles.h2}>Identity approved ✓</Text>

            <Text style={styles.sub}>
              Your salary account is being set up.
            </Text>

            <Button
              label="Back to dashboard"
              onPress={() => router.replace('/(tabs)')}
            />
          </>
        ) : step === 'profile' ? (
          <>
            <Text style={styles.h2}>1 of 3 · Profile basics</Text>

            <Text style={styles.label}>Country</Text>

            <View style={styles.chips}>
              {countries.data.map((c) => (
                <Pressable
                  key={c.code}
                  accessibilityRole="button"
                  onPress={() => setCountry(c)}
                  style={[
                    styles.chip,
                    active?.code === c.code && styles.chipOn,
                  ]}
                >
                  <Text style={styles.chipText}>{c.name}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>
              Phone number {active ? `(${active.dialCode})` : ''}
            </Text>

            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="803 456 7890"
              placeholderTextColor={colors.text.muted}
            />

            <Button
              label="Continue"
              busy={busy}
              onPress={() => {
                if (!active || !phone.trim()) {
                  return Alert.alert(
                    'Missing details',
                    'Choose a country and enter your phone number.',
                  );
                }

                void run(() =>
                  kycApi.saveProfile({
                    countryCode: active.code,
                    phoneNumber: phone.trim(),
                  }),
                );
              }}
            />
          </>
        ) : step === 'identity' ? (
          <>
            <Text style={styles.h2}>2 of 3 · Identity</Text>

            {isNigeria ? (
              <>
                <View style={styles.chips}>
                  {(['bvn', 'nin'] as const).map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setMethod(m)}
                      accessibilityRole="button"
                      style={[
                        styles.chip,
                        method === m && styles.chipOn,
                      ]}
                    >
                      <Text style={styles.chipText}>
                        {m.toUpperCase()}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>
                  {method.toUpperCase()} number
                </Text>

                <TextInput
                  style={styles.input}
                  value={idNumber}
                  onChangeText={(value) =>
                    setIdNumber(value.replace(/\D/g, '').slice(0, 11))
                  }
                  keyboardType="number-pad"
                  maxLength={11}
                  placeholder="11 digits"
                  placeholderTextColor={colors.text.muted}
                />

                <Text style={styles.sub}>
                  Attempts remaining: {attemptsRemaining ?? '-'}
                </Text>

                <Button
                  label="Verify"
                  busy={busy}
                  disabled={
                    typeof attemptsRemaining === 'number' &&
                    attemptsRemaining <= 0
                  }
                  onPress={() => {
                    if (!/^\d{11}$/.test(idNumber)) {
                      return Alert.alert(
                        'Check your number',
                        'Enter exactly 11 digits.',
                      );
                    }

                    if (
                      typeof attemptsRemaining === 'number' &&
                      attemptsRemaining <= 0
                    ) {
                      return Alert.alert(
                        'Verification limit reached',
                        'You have no identity verification attempts remaining. Please try again when verification becomes available.',
                      );
                    }

                    void run(() =>
                      kycApi.verifyNigeria({ method, idNumber }),
                    );
                  }}
                />
              </>
            ) : (
              <>
                <View style={styles.chips}>
                  {['passport', 'drivers_license'].map((d) => (
                    <Pressable
                      key={d}
                      onPress={() => setDocType(d)}
                      accessibilityRole="button"
                      style={[
                        styles.chip,
                        docType === d && styles.chipOn,
                      ]}
                    >
                      <Text style={styles.chipText}>
                        {d === 'passport' ? 'Passport' : "Driver's license"}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Button
                  secondary
                  label={front ? 'Front captured ✓ (retake)' : 'Capture front'}
                  onPress={async () => setFront(await takePhoto())}
                />

                {docType === 'drivers_license' && (
                  <Button
                    secondary
                    label={back ? 'Back captured ✓ (retake)' : 'Capture back'}
                    onPress={async () => setBack(await takePhoto())}
                  />
                )}

                <Button
                  label="Upload document"
                  busy={busy}
                  onPress={() => {
                    if (!front) {
                      return Alert.alert('Front of document required');
                    }

                    void run(() =>
                      kycApi.uploadDocument(
                        docType,
                        front,
                        back ?? undefined,
                      ),
                    );
                  }}
                />
              </>
            )}
          </>
        ) : step === 'liveness' ? (
          <>
            <Text style={styles.h2}>3 of 3 · Liveness</Text>

            <Text style={styles.sub}>
              Take a clear selfie in good light. Face the camera and remove sunglasses.
            </Text>

            <Button
              secondary
              label={selfie ? 'Selfie captured ✓ (retake)' : 'Take selfie'}
              onPress={async () => setSelfie(await takePhoto(true))}
            />

            <Button
              label="Submit"
              busy={busy}
              onPress={() => {
                if (!selfie) {
                  return Alert.alert('Take a selfie first');
                }

                void run(() => kycApi.liveness(selfie));
              }}
            />
          </>
        ) : (
          <ErrorView
            message={`We couldn't recognize the current verification step: ${step || 'unknown'}. Please refresh your verification status.`}
            onRetry={() => {
              void status.refetch();
            }}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080D14' },
  content: { padding: spacing.lg, gap: spacing.md },
  back: { color: colors.brand.primary, fontSize: 16, marginBottom: spacing.sm },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  h2: { color: '#fff', fontSize: 18, fontWeight: '700', marginTop: spacing.sm },
  sub: { color: '#AAB4C2', fontSize: 14, lineHeight: 21 },
  label: { color: '#fff', fontSize: 14, fontWeight: '600' },
  input: {
    backgroundColor: '#101D2A',
    borderWidth: 1,
    borderColor: '#23394D',
    borderRadius: radius.md,
    color: '#fff',
    padding: spacing.md,
    fontSize: 16,
  },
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
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    backgroundColor: '#172330',
    borderWidth: 1,
    borderColor: '#23394D',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});