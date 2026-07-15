import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import pt from './locales/pt.json';
import en from './locales/en.json';
import es from './locales/es.json';
import { MICRO_SAAS_PRICE } from '@/lib/billing';

function injectPrice(localeData: any): any {
  const price = MICRO_SAAS_PRICE;

  const priceBrlComma = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  const priceBrlDot = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BRL' }).format(price);
  const priceUsdDot = `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(price)} USD`;
  const priceUsdComma = `USD ${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2 }).format(price)}`;

  const replacer = (val: string) => {
    return val
      .replace(/__PRICE_BRL_COMMA__/g, priceBrlComma)
      .replace(/__PRICE_BRL_DOT__/g, priceBrlDot)
      .replace(/__PRICE_USD_DOT__/g, priceUsdDot)
      .replace(/__PRICE_USD_COMMA__/g, priceUsdComma);
  };

  const walk = (obj: any): any => {
    if (typeof obj === 'string') {
      return replacer(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(walk);
    }
    if (typeof obj === 'object' && obj !== null) {
      const res: any = {};
      for (const k in obj) {
        res[k] = walk(obj[k]);
      }
      return res;
    }
    return obj;
  };

  return walk(localeData);
}

const resources = {
  pt: { translation: injectPrice(pt) },
  en: { translation: injectPrice(en) },
  es: { translation: injectPrice(es) },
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

