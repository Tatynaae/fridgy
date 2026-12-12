
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { authApi, type User } from '@/api/auth';
import { ApiError } from '@/api/client';
import {
  clearAccessToken,
  getAccessToken,
  saveAccessToken,
} from '@/lib/token-storage';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: {
    email: string;
    password: string;
    displayName?: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (partial: Partial<User>) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Восстанавливаем пользователя при запуске приложения.
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const token = await getAccessToken();

        if (!token) return;

        const me = await authApi.me();

        if (mounted) {
          setUser(me);
        }
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await clearAccessToken();
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authApi.login({ email, password });

    await saveAccessToken(result.accessToken);
    setUser(result.user);
  }, []);

  const signUp = useCallback(
    async (input: {
      email: string;
      password: string;
      displayName?: string;
    }) => {
      await authApi.register(input);
      await signIn(input.email, input.password);
    },
    [signIn],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Локальный выход выполняется даже при недоступности сервера.
    }

    await clearAccessToken();
    setUser(null);
  }, []);

  // Обновляем пользователя без повторного входа.
  const updateUser = useCallback((partial: Partial<User>) => {
    setUser((current) => {
      if (!current) return current;

      return {
        ...current,
        ...partial,
      };
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signUp,
      signOut,
      updateUser,
    }),
    [user, loading, signIn, signUp, signOut, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }

  return ctx;
}
