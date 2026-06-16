import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LIGHT, DARK, type ThemeColors } from '@/constants/colors';

const STORAGE_KEY = 'jaayma_theme';

interface ThemeState {
  mode: 'light' | 'dark';
  colors: ThemeColors;
  hydrated: boolean;
  toggle: () => void;
  hydrate: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  colors: LIGHT,
  hydrated: false,
  toggle: () => {
    const mode = get().mode === 'light' ? 'dark' : 'light';
    set({ mode, colors: mode === 'light' ? LIGHT : DARK });
    AsyncStorage.setItem(STORAGE_KEY, mode).catch(() => undefined);
  },
  hydrate: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        set({ mode: saved, colors: saved === 'light' ? LIGHT : DARK });
      }
    } finally {
      set({ hydrated: true });
    }
  },
}));
