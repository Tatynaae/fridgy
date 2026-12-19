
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
import { ApiError, setUnauthorizedHandler } from '@/api/client';
import { queryClient } from '@/lib/query-client';
import {
  clearAccessToken,
  clearCachedUser,
  getAccessToken,
  getCachedUser,
  saveAccessToken,
  saveCachedUser,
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

  // Локальный выход: токен, сохранённый пользователь и кэш запросов (чтобы следующий
  // пользователь не увидел чужие результаты). Рецепты в RecipesContext привязаны к user.id
  const resetSession = useCallback(async () => {
    await Promise.allSettled([clearAccessToken(), clearCachedUser()]);
    queryClient.clear();
    setUser(null);
  }, []);

  // 401 у запроса с токеном: токен просрочен или отозван. Обновления токена на сервере нет,
  // поэтому выходим. Проверка токена защищает от запоздалого ответа старой сессии
  useEffect(() => {
    setUnauthorizedHandler(async (failedToken) => {
      if ((await getAccessToken()) === failedToken) await resetSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [resetSession]);

  // При старте: берём токен из secure storage и проверяем его через /auth/me
  useEffect(() => {
    (async () => {
      try {
        const token = await getAccessToken();

        if (!token) return;
        const cached = await getCachedUser<User>();
        try {
          const me = await authApi.me();
          const known = cached?.id === me.id ? cached : null;
          const next: User = {
            ...me,
            displayName: me.displayName ?? known?.displayName ?? null,
          };
          setUser(next);
          await saveCachedUser(next).catch(() => {});
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            // Токен просрочен/отозван
            await resetSession();
          } else if (cached) {
            // Нет сети, таймаут или сервер лежит: остаёмся в аккаунте по сохранённым данным
            setUser(cached);
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [resetSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authApi.login({ email, password });

    await saveAccessToken(result.accessToken);
    await saveCachedUser(result.user).catch(() => {});
    queryClient.clear();
    setUser(result.user);
  }, []);

  const signUp = useCallback(
    async (input: { email: string; password: string; displayName?: string }) => {
      try {
        await authApi.register(input);
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 409) throw error;
        // Email уже есть: возможно, прошлая попытка создала аккаунт, но вход не удался.
        // Пробуем войти с теми же данными; чужой аккаунт с другим паролем не откроется
        try {
          await signIn(input.email, input.password);
          return;
        } catch {
          throw error;
        }
      }
      // register токен не возвращает — сразу логинимся
      try {
        await signIn(input.email, input.password);
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'ошибка';
        const status = error instanceof ApiError ? error.status : 0;
        throw new ApiError(
          `Аккаунт создан, но войти не удалось (${reason}). Нажмите кнопку ещё раз или войдите на экране входа`,
          status,
        );
      }
    },
    [signIn],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Локальный выход выполняется даже при недоступности сервера.
    }
    await resetSession();
  }, [resetSession]);

  // Обновляем пользователя без повторного входа.
  const updateUser = useCallback((partial: Partial<User>) => {
    setUser((current) => {
      if (!current) return current;

      const next = { ...current, ...partial };
      saveCachedUser(next).catch(() => {});
      return next;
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
