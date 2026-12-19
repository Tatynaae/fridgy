import { useEffect, useState } from 'react';
import { useThemePreference } from '@/context/theme-context';

export function useColorScheme(): 'light' | 'dark' {
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const { resolvedScheme } = useThemePreference();

  if (hasHydrated) {
    return resolvedScheme;
  }

  return 'light';
}