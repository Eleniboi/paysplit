import { apiClient } from '@/src/services/api/client';

export type Txn = {
  id: string;
  reference?: string;
  description?: string;
  narration?: string;
  type?: string;
  status?: string;
  signedAmount?: number;
  amount?: number;
  createdAt?: string;
  [key: string]: unknown;
};

export const txnApi = {
  list: async (): Promise<Txn[]> => {
    const d = (await apiClient.get('/transactions', { params: { limit: 50 } })).data;
    return Array.isArray(d) ? d : (d?.data ?? []);
  },
  detail: async (id: string) => (await apiClient.get<Txn>(`/transactions/${id}`)).data,
  exportCsv: async () =>
    (await apiClient.get<string>('/transactions/export', { responseType: 'text' })).data,
};
