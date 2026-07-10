import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

const THEME_KEY = '@int_theme';

export function useThemePreference() {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState<'light' | 'dark' | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((val) => {
      if (val === 'light' || val === 'dark') {
        setPreference(val);
      }
      setLoaded(true);
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem(THEME_KEY, next);
      return next;
    });
  }, []);

  const resolvedScheme = preference ?? systemScheme ?? 'light';
  const isDark = resolvedScheme === 'dark';

  return { isDark, resolvedScheme, toggleTheme, loaded, preference };
}
