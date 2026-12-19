import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Appearance } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type ThemePreference = 'system' | 'light' | 'dark';

type ThemePreferenceContextValue = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
  ready: boolean;
};

const STORAGE_KEY = 'fridgy-theme-preference';
const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const loadPreference = async () => {
      try {
        const saved = await SecureStore.getItemAsync(STORAGE_KEY);
        const next: ThemePreference =
          saved === 'light' || saved === 'dark' || saved === 'system'
            ? saved
            : 'system';

        Appearance.setColorScheme(next === 'system' ? 'unspecified' : next);
        if (active) setPreferenceState(next);
      } catch {
        Appearance.setColorScheme('unspecified');
      } finally {
        if (active) setReady(true);
      }
    };

    void loadPreference();
    return () => {
      active = false;
    };
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    // Обновляем системную палитру сразу: экраны, навигация и клавиатура
    // получают новую тему через useColorScheme без перезапуска приложения.
    Appearance.setColorScheme(next === 'system' ? 'unspecified' : next);
    setPreferenceState(next);
    void SecureStore.setItemAsync(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ preference, setPreference, ready }),
    [preference, setPreference, ready],
  );

  // Не показываем приложение до чтения сохранённой темы — иначе будет вспышка
  // системной темы перед применением пользовательского выбора.
  if (!ready) return null;

  return (
    <ThemePreferenceContext.Provider value={value}>
      {children}
    </ThemePreferenceContext.Provider>
  );
}

export function useThemePreference() {
  const context = useContext(ThemePreferenceContext);
  if (!context) {
    throw new Error('useThemePreference must be used inside ThemePreferenceProvider');
  }
  return context;
}
