import { useThemeStore } from '@/stores/themeStore';

export function useTheme() {
  const mode = useThemeStore((s) => s.mode);
  const colors = useThemeStore((s) => s.colors);
  const toggle = useThemeStore((s) => s.toggle);
  return { mode, colors, toggle, isDark: mode === 'dark' };
}
