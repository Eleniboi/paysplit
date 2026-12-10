import { useNetInfo } from '@react-native-community/netinfo';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/src/constants/theme';

export function OfflineBanner() {
  const { isConnected, isInternetReachable } = useNetInfo();
  const insets = useSafeAreaInsets();
  const offline = isConnected === false || isInternetReachable === false;

  if (!offline) return null;

  return (
    <View
      accessibilityRole="alert"
      style={[styles.banner, { top: insets.top }]}
      pointerEvents="none"
    >
      <Text style={styles.text}>You're offline. Showing saved data where available.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: colors.status.warning,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  text: { color: colors.text.primary, fontSize: 13, fontWeight: '600', textAlign: 'center' },
});