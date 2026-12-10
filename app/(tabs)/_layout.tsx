import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { colors } from '@/src/constants/theme';
import { Redirect } from 'expo-router';
import { useAuth } from '@/src/features/authentication/context/AuthContext';

// inside the component, above your existing return:
export default function TabLayout() {
  const { isLoading, isAuthenticated } = useAuth();
if (isLoading) return null;
if (!isAuthenticated) return <Redirect href="/(auth)/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand.primary,
        tabBarInactiveTintColor: colors.text.secondary,
        tabBarStyle: {
          backgroundColor: colors.background.light,
          borderTopColor: colors.border.default,
          height: 64,
          paddingTop: 8,
          paddingBottom: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'house.fill',
                android: 'home',
                web: 'home',
              }}
              tintColor={color}
              size={23}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="wallets"
        options={{
          title: 'Wallets',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'wallet.bifold',
                android: 'account_balance_wallet',
                web: 'wallet',
              }}
              tintColor={color}
              size={23}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="rules"
        options={{
          title: 'Split Rules',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'arrow.left.arrow.right',
                android: 'call_split',
                web: 'repeat',
              }}
              tintColor={color}
              size={23}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'clock.arrow.circlepath',
                android: 'history',
                web: 'history',
              }}
              tintColor={color}
              size={23}
            />
          ),
        }}
      />
    </Tabs>
  );
}