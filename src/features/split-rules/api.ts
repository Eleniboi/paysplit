import { apiClient } from '@/src/services/api/client';

// Unconfirmed by the docs. Change here if the server rejects them.
export const METHOD_FIXED = 'fixed';
export const METHOD_PERCENT = 'percentage';

export type SplitRule = {
  id: string;
  name: string;
  priority: number;
  method: string;
  value: number;
  status?: string;
  destinationName?: string;
  [key: string]: unknown;
};

export type CreateRuleBody = {
  name: string;
  priority: number;
  destinationType: 'wallet' | 'beneficiary';
  walletId?: string;
  beneficiaryId?: string;
  method: string;
  value: number;
  status?: 'active' | 'paused';
};

export const rulesApi = {
  list: async (): Promise<SplitRule[]> => {
    const d = (await apiClient.get('/split-rules')).data;
    return Array.isArray(d) ? d : (d?.data ?? []);
  },
  create: (body: CreateRuleBody) => apiClient.post('/split-rules', body),
  runNow: () => apiClient.post('/split-runs'),
};
