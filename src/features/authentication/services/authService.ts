import axios from 'axios';

import { apiClient } from '@/src/services/api/client';
import { tokenStorage } from '@/src/services/storage/tokenStorage';

export type SignupRequest = {
  firstName: string;
  lastName: string;
  email: string;
};

export type VerifyEmailRequest = {
  email: string;
  code: string;
};

export type SetPasswordRequest = {
  password: string;
  confirmPassword: string;
};

export type LoginRequest = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export const authService = {
  async signup(data: SignupRequest) {
    return apiClient.post('/auth/signup', data);
  },

  async verifyEmail(data: VerifyEmailRequest) {
    const response = await apiClient.post('/auth/email/verify', data);

    const setupToken = response.data?.setupToken;

    if (typeof setupToken !== 'string' || !setupToken) {
      throw new Error('The server did not return a valid setup token.');
    }

    await tokenStorage.saveSetupToken(setupToken);

    return response.data;
  },

  async setPassword(data: SetPasswordRequest) {
    try {
      const setupToken = await tokenStorage.getSetupToken();

      if (!setupToken) {
        throw new Error(
          'Your verification session has expired. Please verify your email again.',
        );
      }

      const response = await apiClient.post(
        '/auth/password/set',
        {
          password: data.password,
          confirmPassword: data.confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${setupToken}`,
          },
        },
      );

      const accessToken = response.data?.accessToken;

      if (typeof accessToken !== 'string' || !accessToken) {
        throw new Error('The server did not return an access token.');
      }

      // Store the authenticated session.
      await tokenStorage.saveAccessToken(accessToken);

      // The setup token is no longer needed.
      await tokenStorage.removeSetupToken();

      // Temporary diagnostic: inspect onboarding information.
      console.log(
        'ONBOARDING RESPONSE:',
        JSON.stringify(response.data?.onboarding, null, 2),
      );

      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.error('Password setup failed:', {
          status: error.response?.status,
          message: error.message,
        });
      } else {
        console.error('Password setup failed:', error);
      }

      throw error;
    }
  },
    async login(data: LoginRequest) {
    const response = await apiClient.post('/auth/login', data);

    const accessToken = response.data?.accessToken;

    if (typeof accessToken !== 'string' || !accessToken) {
      throw new Error('The server did not return an access token.');
    }

    await tokenStorage.saveAccessToken(accessToken);

    return response.data;
  },

  async getCurrentUser() {
    return apiClient.get('/auth/me');
  },

  async logout() {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      await tokenStorage.removeAccessToken();
      await tokenStorage.removeSetupToken();
    }
  },
};