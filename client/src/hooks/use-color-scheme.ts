import { useThemePreference } from '@/context/theme-context';

export function useColorScheme(): 'light' | 'dark' {
  return useThemePreference().resolvedScheme;
}