import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import axios from 'axios';

import { authService, type LoginRequest } from '../services/authService';
import { tokenStorage } from '@/src/services/storage/tokenStorage';

type AuthContextValue = {
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  clearLocalSessionForTesting: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);


export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const clearLocalSessionForTesting = async () => {
  await tokenStorage.clearTokens();
  setIsAuthenticated(false);

};

  const refreshSession = useCallback(async () => {
    const token = await tokenStorage.getAccessToken();

    if (!token) {
      setIsAuthenticated(false);
      return;
    }

    try {
      await authService.getCurrentUser();
      setIsAuthenticated(true);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        await tokenStorage.removeAccessToken();
        setIsAuthenticated(false);
        return;
      }

      // A network failure does not prove the token is invalid.
      // Keep the local session and let screens handle API connectivity.
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    refreshSession()
      .catch(() => setIsAuthenticated(false))
      .finally(() => setIsLoading(false));
  }, [refreshSession]);

  const login = useCallback(async (data: LoginRequest) => {
    await authService.login(data);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setIsAuthenticated(false);
    }
  }, []);

  return (
    <AuthContext.Provider
  value={{
    isLoading,
    isAuthenticated,
    login,
    logout,
    refreshSession,
    clearLocalSessionForTesting,
  }}
>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}