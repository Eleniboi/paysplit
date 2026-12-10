import { apiClient } from '@/src/services/api/client';

export type Category = { id: string; name: string; slug: string };
export type AccentColor = { key: string; hex: string };

export type Wallet = {
  id: string;
  name: string;
  accentColor?: string;
  targetAmount?: number | null;
  balance?: number;
  availableBalance?: number;
  [key: string]: unknown;
};

export const walletsApi = {
  list: async () => (await apiClient.get<Wallet[]>('/wallets')).data,
  categories: async () => (await apiClient.get<Category[]>('/categories')).data,
  colors: async () => (await apiClient.get<AccentColor[]>('/wallets/accent-colors')).data,
  create: (body: {
    name: string;
    categoryId: string;
    accentColor: string;
    targetAmount?: number | null;
  }) => apiClient.post('/wallets', body),
};
