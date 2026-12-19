import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider, type Theme } from 'expo-router';
import { useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppSplash } from '@/components/app-splash';
import AppTabs from '@/components/app-tabs';
import { Colors } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { ThemePreferenceProvider, useThemePreference } from '@/context/theme-context';
import { RecipesProvider } from '@/context/recipes-context';
import { SavedRecipesProvider } from '@/context/saved-recipes-context';
import { ScanHistoryProvider } from '@/context/scan-history-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { queryClient } from '@/lib/query-client';

void SplashScreen.preventAutoHideAsync().catch(() => {});

// Экраны только для гостей: вошедшего пользователя с них отправляем на главную
const GUEST_ONLY_ROUTES = ['login', 'register', 'forgot-password'];
// Доступны и без входа, и после него. reset-password открывается по ссылке из письма:
// если бы вошедшего уводило на главную, токен из ссылки терялся бы
const OPEN_ROUTES = ['reset-password', 'terms', 'privacy'];

// Тема навигации на цветах приложения: фон между экранами и при переходах совпадает с экранами
function navigationTheme(scheme: 'light' | 'dark'): Theme {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const colors = Colors[scheme];
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      background: colors.screen,
      card: colors.screen,
      text: colors.textPrimary,
      border: colors.cardBorder,
    },
  };
}

// Не авторизован -> /login, авторизован на экране входа -> главная
function AuthGate() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const segment = segments[0] ?? '';
  const guestOnly = GUEST_ONLY_ROUTES.includes(segment);
  const isOpen = guestOnly || OPEN_ROUTES.includes(segment);

  useEffect(() => {
    if (loading) return;
    if (!user && !isOpen) router.replace('/login');
    else if (user && guestOnly) router.replace('/');
  }, [user, loading, guestOnly, isOpen, router]);

  // Пока идёт проверка токена или редирект, вместо экрана показываем заставку
  const canShowRoute = !loading && (user ? !guestOnly : isOpen);

  return (
    <View
      style={styles.root}
      onLayout={() => void SplashScreen.hideAsync().catch(() => {})}
    >
      <AppTabs
        loadingScreen={canShowRoute ? null : <AppSplash />}
        hideTabBar={!canShowRoute || isOpen}
      />
    </View>
  );
}

function AppLayoutContent() {
  const { ready } = useThemePreference();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  if (!ready) return null;
  return (
    <ThemeProvider value={navigationTheme(scheme)}>
      {/* Один статус-бар на всё приложение: тёмные значки на светлой теме, светлые на тёмной */}
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RecipesProvider>
            <SavedRecipesProvider>
              <ScanHistoryProvider>
                <AuthGate />
              </ScanHistoryProvider>
            </SavedRecipesProvider>
          </RecipesProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});


export default function TabLayout() {
  return (
    <ThemePreferenceProvider>
      <AppLayoutContent />
    </ThemePreferenceProvider>
  );
}
