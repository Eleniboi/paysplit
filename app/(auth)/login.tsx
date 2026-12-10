import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import axios from 'axios';

import { useAuth } from '@/src/features/authentication/context/AuthContext';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
import { colors, radius, spacing } from '@/src/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      Alert.alert('Missing information', 'Enter your email and password.');
      return;
    }

    setLoading(true);

    try {
      await login({
        email: normalizedEmail,
        password,
        rememberMe,
      });

      router.replace('/(tabs)');
    } catch (error: unknown) {
      if (
        axios.isAxiosError(error) &&
        error.response?.data?.code === 'ACCOUNT_SETUP_INCOMPLETE'
      ) {
        router.replace({
          pathname: '/(auth)/verify-email',
          params: { email: normalizedEmail },
        });
        return;
      }

      const message = axios.isAxiosError(error)
        ? getErrorMessage(
            error.response?.data?.message,
            error.message,
          )
        : getErrorMessage(
            error instanceof Error ? error.message : undefined,
          );

      Alert.alert('Login failed', message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.brand}>PaySplit</Text>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in to manage your salary and allocations.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email address</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor={colors.text.muted}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor={colors.text.muted}
            secureTextEntry
            autoCapitalize="none"
          />

          <Pressable
            style={styles.rememberRow}
            onPress={() => setRememberMe((current) => !current)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: rememberMe }}
          >
            <View style={[styles.checkbox, rememberMe && styles.checked]}>
              {rememberMe && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.rememberText}>Remember me</Text>
          </Pressable>

          <Pressable
            style={[styles.button, loading && styles.disabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.text.inverse} />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </Pressable>

          <Pressable onPress={() => router.push('/(auth)/signup')}>
            <Text style={styles.footer}>
              Don't have an account? <Text style={styles.link}>Sign up</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.dark,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.xl,
  },
  brand: {
    color: colors.brand.primary,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.text.inverse,
    fontSize: 30,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.text.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  form: {
    gap: spacing.md,
  },
  label: {
    color: colors.text.inverse,
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.surface.dark,
    borderWidth: 1,
    borderColor: colors.border.strong,
    borderRadius: radius.md,
    color: colors.text.inverse,
    padding: spacing.md,
    fontSize: 16,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.text.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  checkmark: {
    color: colors.text.inverse,
    fontWeight: '700',
  },
  rememberText: {
    color: colors.text.muted,
    fontSize: 14,
  },
  button: {
    backgroundColor: colors.brand.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    marginTop: spacing.sm,
  },
  disabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '700',
  },
  footer: {
    color: colors.text.muted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  link: {
    color: colors.brand.primary,
    fontWeight: '700',
  },
});