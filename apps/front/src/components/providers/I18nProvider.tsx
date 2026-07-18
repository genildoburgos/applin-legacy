'use client';

import { useEffect, useState } from 'react';
import i18n from '@/i18n';

const STORAGE_KEY = 'applin_lang';

/**
 * Client-side i18n provider.
 * 
 * Strategy to avoid hydration mismatch:
 * 1. i18n initializes with lng='pt' (same as server-rendered HTML)
 * 2. After mount, this provider reads localStorage and switches language if needed
 * 3. The language change triggers a re-render with the correct translations
 * 
 * This causes a brief flash of PT content if the user has EN/ES saved,
 * but avoids hydration errors entirely.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const initializeLanguage = () => {
      // Read saved language preference from localStorage
      const saved = localStorage.getItem(STORAGE_KEY);
      let targetLang = 'pt';

      if (saved && ['pt', 'en', 'es'].includes(saved)) {
        targetLang = saved;
      } else if (typeof navigator !== 'undefined') {
        // Auto-detect browser language if no preference is stored
        const browserLang = navigator.language || (navigator.languages && navigator.languages[0]) || '';
        const cleanLang = browserLang.toLowerCase().split('-')[0];
        const supported = ['pt', 'en', 'es'];
        if (supported.includes(cleanLang)) {
          targetLang = cleanLang;
        }
      }

      if (targetLang !== i18n.language) {
        i18n.changeLanguage(targetLang);
      }
      setHydrated(true);
    };

    if (document.readyState === 'complete') {
      initializeLanguage();
    } else {
      window.addEventListener('load', initializeLanguage);
      return () => window.removeEventListener('load', initializeLanguage);
    }
  }, []);

  // Listen to language changes and persist to localStorage
  useEffect(() => {
    if (!hydrated) return;

    const handleLanguageChanged = (lng: string) => {
      localStorage.setItem(STORAGE_KEY, lng);
      // Update <html lang=""> attribute for accessibility
      document.documentElement.lang = lng === 'pt' ? 'pt-BR' : lng;
    };

    i18n.on('languageChanged', handleLanguageChanged);
    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, [hydrated]);

  return <>{children}</>;
}
