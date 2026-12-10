import axios from 'axios';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { authService } from '@/src/features/authentication/services/authService';
import { colors, radius, spacing } from '@/src/constants/theme';

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleVerify() {
    if (!email || !/^\d{6}$/.test(code)) {
      Alert.alert('Invalid code', 'Enter the six-digit code sent to your email.');
      return;
    }

    try {
      setLoading(true);

      await authService.verifyEmail({ email, code });

      router.push({
  pathname: '/(auth)/create-password',
  params: { email },
});
    } catch (error: unknown) {
  const message = axios.isAxiosError(error)
    ? getErrorMessage(
        error.response?.data?.message,
        error.message,
      )
    : getErrorMessage(
        error instanceof Error ? error.message : undefined,
      );

  Alert.alert('Verification failed', message);
} finally {
  setLoading(false);
}
  }

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>PaySplit</Text>
      <Text style={styles.title}>Verify your email</Text>
      <Text style={styles.subtitle}>
        Enter the six-digit verification code sent to {email || 'your email'}.
      </Text>

      <TextInput
        style={styles.input}
        value={code}
        onChangeText={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="000000"
        placeholderTextColor={colors.text.muted}
        textAlign="center"
        accessibilityLabel="Six-digit email verification code"
      />

      <Pressable
        style={styles.button}
        onPress={handleVerify}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={colors.text.inverse} />
        ) : (
          <Text style={styles.buttonText}>Verify email</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>Back to sign up</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background.light,
  },
  brand: {
    color: colors.brand.primary,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text.primary,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.text.secondary,
    fontSize: 15,
    lineHeight: 23,
    marginBottom: spacing.xl,
  },
  input: {
    height: 60,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: radius.md,
    fontSize: 24,
    letterSpacing: 10,
    color: colors.text.primary,
  },
  button: {
    height: 54,
    backgroundColor: colors.brand.primary,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  buttonText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '700',
  },
  back: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  backText: {
    color: colors.brand.primary,
    fontWeight: '600',
  },
});
