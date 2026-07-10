import { Colors } from '@/constants/theme';
import { useThemePreference } from '@/hooks/use-theme-preference';

export function useTheme() {
  const { isDark } = useThemePreference();
  return isDark ? Colors.dark : Colors.light;
}
