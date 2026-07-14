import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import pt from './locales/pt.json';
import en from './locales/en.json';
import es from './locales/es.json';

const resources = {
  pt: { translation: pt },
  en: { translation: en },
  es: { translation: es },
};

// Initializes with fallback 'pt' and NO browser detection.
// Detection happens client-side only via I18nProvider to avoid hydration mismatch.
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'pt', // Always start with pt (matches SSR output)
    fallbackLng: 'pt',
    supportedLngs: ['pt', 'en', 'es'],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;
