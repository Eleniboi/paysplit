import { router } from 'expo-router';
import { useAuth } from '@/src/features/authentication/context/AuthContext';
import { SymbolView } from 'expo-symbols';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/src/constants/theme';

export default function DashboardScreen() {
  const { clearLocalSessionForTesting } = useAuth();
  const currentHour = new Date().getHours();

const greeting =
  currentHour < 12
    ? 'Good morning!'
    : currentHour < 17
      ? 'Good afternoon!'
      : 'Good evening!';
  const currentDate = new Date().toLocaleDateString('en-NG', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Dashboard heading */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.date}>{currentDate}</Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View notifications"
            style={styles.notificationButton}
          >
            <SymbolView
  name={{
    ios: 'bell.fill',
    android: 'notifications',
    web: 'notifications',
  }}
  tintColor="#FFFFFF"
  size={24}
/>
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        {/* Notification card */}
        <View style={styles.notificationCard}>
          <View style={styles.notificationHeading}>
            <Text style={styles.notificationTitle}>
              Notifications
            </Text>

            <Pressable
              accessibilityRole="button"
              onPress={() => {}}
            >
              <Text style={styles.viewText}>View ›</Text>
            </Pressable>
          </View>

          <Text style={styles.notificationMessage}>
            You're all set! Your financial updates will appear here.
          </Text>

          <Text style={styles.notificationFooter}>
            PaySplit updates
          </Text>
        </View>

        {/* Dashboard actions */}
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            style={styles.exportButton}
            onPress={() => {}}
          >
            <Text style={styles.exportText}>Export ↗</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={styles.createButton}
            onPress={() => {}}
          >
            <Text style={styles.createText}>＋ Create Wallet</Text>
          </Pressable>
        </View>

        {/* Dashboard content placeholder */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your overview</Text>
          <Text style={styles.sectionDescription}>
            Your salary, available balance and allocations will
            appear here once your account is connected.
          </Text>
        </View>
        {__DEV__ && (
  <Pressable
    accessibilityRole="button"
    style={{
      marginTop: spacing.lg,
      padding: spacing.md,
      borderRadius: radius.md,
      backgroundColor: '#8B2525',
      alignItems: 'center',
    }}
    onPress={async () => {
      await clearLocalSessionForTesting();
      router.replace('/(auth)/signup');
    }}
  >
    <Text style={styles.exportText}>Reset Local Session (Testing)</Text>
  </Pressable>
)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#080D14',
  },

  scrollContent: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },

  greeting: {
    color: colors.text.inverse,
    fontSize: 28,
    fontWeight: '700',
  },

  date: {
    color: '#AAB4C2',
    fontSize: 13,
    marginTop: spacing.sm,
  },

  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    backgroundColor: '#172330',
    justifyContent: 'center',
    alignItems: 'center',
  },

  notificationIcon: {
    color: colors.text.inverse,
    fontSize: 23,
  },

  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.status.error,
  },

  notificationCard: {
    backgroundColor: '#101D2A',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#23394D',
    padding: spacing.lg,
    marginBottom: spacing.lg,
    minHeight: 170,
    justifyContent: 'space-between',
  },

  notificationHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  notificationTitle: {
    color: colors.text.inverse,
    fontSize: 15,
    fontWeight: '600',
  },

  viewText: {
    color: colors.brand.primary,
    fontSize: 14,
    fontWeight: '600',
  },

  notificationMessage: {
    color: colors.text.inverse,
    fontSize: 18,
    lineHeight: 27,
    marginVertical: spacing.lg,
  },

  notificationFooter: {
    color: '#8D9BAB',
    fontSize: 12,
  },

  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },

  exportButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#637487',
    justifyContent: 'center',
    alignItems: 'center',
  },

  exportText: {
    color: colors.text.inverse,
    fontSize: 14,
    fontWeight: '600',
  },

  createButton: {
    flex: 1.5,
    minHeight: 54,
    borderRadius: radius.md,
    backgroundColor: colors.brand.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  createText: {
    color: colors.text.inverse,
    fontSize: 14,
    fontWeight: '700',
  },

  section: {
    backgroundColor: '#101D2A',
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#23394D',
  },

  sectionTitle: {
    color: colors.text.inverse,
    fontSize: 19,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },

  sectionDescription: {
    color: '#AAB4C2',
    fontSize: 14,
    lineHeight: 22,
  },
});
