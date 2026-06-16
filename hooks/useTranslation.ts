import { useLangStore } from '@/stores/langStore';
import { i18n } from '@/locales/i18n';

export function useTranslation() {
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const t = (key: string, options?: Record<string, string | number>): string =>
    i18n.t(key, options);
  return { t, lang, setLang };
}
