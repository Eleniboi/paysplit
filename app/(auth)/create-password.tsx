import { useAuth } from '@/src/features/authentication/context/AuthContext';
import axios from 'axios';
import { getErrorMessage } from '@/src/utils/getErrorMessage';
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
import { router } from 'expo-router';

import { authService } from '@/src/features/authentication/services/authService';
import { colors, radius, spacing } from '@/src/constants/theme';


export default function CreatePasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { refreshSession } = useAuth();

  async function handleCreatePassword() {
    if (!password || !confirmPassword) {
      Alert.alert('Missing information', 'Enter and confirm your password.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Your passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      await authService.setPassword({
        password,
        confirmPassword,
      });
      await refreshSession();

      Alert.alert(
        'Account created',
        'Your password has been created successfully.',
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/(tabs)'),
          },
        ],
      );
    } catch (error: unknown) {
      const message = axios.isAxiosError(error)
        ? getErrorMessage(
            error.response?.data?.message,
            error.message,
          )
        : getErrorMessage(
            error instanceof Error ? error.message : undefined,
          );

      Alert.alert('Password setup failed', message);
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
        <View>
          <Text style={styles.brand}>PaySplit</Text>

          <Text style={styles.title}>Create your password</Text>

          <Text style={styles.subtitle}>
            Create a password to secure your PaySplit account.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Password</Text>

          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor={colors.text.muted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Confirm password</Text>

          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Re-enter your password"
            placeholderTextColor={colors.text.muted}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Pressable
            onPress={() => setShowPassword((previous) => !previous)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide passwords' : 'Show passwords'}
          >
            <Text style={styles.visibilityText}>
              {showPassword ? 'Hide passwords' : 'Show passwords'}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleCreatePassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.text.inverse} />
            ) : (
              <Text style={styles.buttonText}>Create password</Text>
            )}
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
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
  form: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  input: {
    height: 54,
    borderWidth: 1,
    borderColor: colors.border.default,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    color: colors.text.primary,
    fontSize: 15,
  },
  visibilityText: {
    color: colors.brand.primary,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    paddingVertical: spacing.sm,
  },
  button: {
    height: 54,
    backgroundColor: colors.brand.primary,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '700',
  },
});
