import { apiClient } from '@/src/services/api/client';

export type Country = {
  code: string;
  name: string;
  dialCode: string;
  currency: string;
  region: 'nigeria' | 'international';
  methods: string[];
};

const file = (uri: string, name: string) =>
  ({ uri, name: `${name}.jpg`, type: 'image/jpeg' }) as any;

const multipart = { headers: { 'Content-Type': 'multipart/form-data' } };

export const kycApi = {
  countries: async () => (await apiClient.get<Country[]>('/kyc/countries')).data,
  status: async () => (await apiClient.get('/kyc/status')).data,
  saveProfile: (body: { countryCode: string; phoneNumber: string }) =>
    apiClient.put('/kyc/profile', body),
  verifyNigeria: (body: { method: 'bvn' | 'nin'; idNumber: string }) =>
    apiClient.post('/kyc/identity/nigeria', body),
  uploadDocument: (documentType: string, front: string, back?: string) => {
    const form = new FormData();
    form.append('documentType', documentType);
    form.append('front', file(front, 'front'));
    if (back) form.append('back', file(back, 'back'));
    return apiClient.post('/kyc/identity/international', form, multipart);
  },
  liveness: (selfieUri: string) => {
    const form = new FormData();
    form.append('selfie', file(selfieUri, 'selfie'));
    return apiClient.post('/kyc/liveness', form, multipart);
  },
};
