import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { i18n } from '@/locales/i18n';

const STORAGE_KEY = 'jaayma_lang';
export type Lang = 'fr' | 'en';

interface LangState {
  lang: Lang;
  hydrated: boolean;
  setLang: (lang: Lang) => void;
  hydrate: () => Promise<void>;
}

export const useLangStore = create<LangState>((set) => ({
  lang: 'fr',
  hydrated: false,
  setLang: (lang) => {
    i18n.locale = lang;
    set({ lang });
    AsyncStorage.setItem(STORAGE_KEY, lang).catch(() => undefined);
  },
  hydrate: async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const device = getLocales()[0]?.languageCode === 'en' ? 'en' : 'fr';
      const lang: Lang = saved === 'en' || saved === 'fr' ? saved : device;
      i18n.locale = lang;
      set({ lang });
    } finally {
      set({ hydrated: true });
    }
  },
}));
