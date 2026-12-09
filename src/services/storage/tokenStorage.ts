import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'accessToken';
const SETUP_TOKEN_KEY = 'setupToken';

export const tokenStorage = {
  async saveAccessToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  },

  async getAccessToken(): Promise<string | null> {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  async removeAccessToken(): Promise<void> {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  },

  async saveSetupToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(SETUP_TOKEN_KEY, token);
  },

  async getSetupToken(): Promise<string | null> {
    return SecureStore.getItemAsync(SETUP_TOKEN_KEY);
  },

  async removeSetupToken(): Promise<void> {
    await SecureStore.deleteItemAsync(SETUP_TOKEN_KEY);
  },

  async clearTokens(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(SETUP_TOKEN_KEY),
    ]);
  },
};
