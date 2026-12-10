import { apiClient } from '@/src/services/api/client';

export type Bank = { code: string; name: string };

export type Beneficiary = {
  id: string;
  accountName?: string;
  bankName?: string;
  maskedAccountNumber?: string;
  accountNumber?: string;
  status?: string;
  [key: string]: unknown;
};

export const beneficiariesApi = {
  banks: async () => (await apiClient.get<Bank[]>('/banks')).data,
  resolve: async (bankCode: string, accountNumber: string) =>
    (await apiClient.post<{ accountName: string; bankName: string }>(
      '/beneficiaries/resolve',
      { bankCode, accountNumber },
    )).data,
  list: async (): Promise<Beneficiary[]> => {
    const d = (await apiClient.get('/beneficiaries')).data;
    return Array.isArray(d) ? d : (d?.data ?? []);
  },
  create: (body: { bankCode: string; accountNumber: string; categoryId: string; narration?: string }) =>
    apiClient.post('/beneficiaries', body),
};
