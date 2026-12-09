import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '@/src/constants/theme';

export default function WalletsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Wallets</Text>
      <Text style={styles.description}>
        Your savings wallets will appear here.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
    padding: spacing.lg,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text.primary,
  },
  description: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
});