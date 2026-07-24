'use client';

import { useEffect } from 'react';
import i18n from '@/i18n';
import { getRouteHtmlLang } from '@/lib/seo/route-locale';

const STORAGE_KEY = 'applin_lang';

/**
 * Client-side i18n provider.
 *
 * Strategy to avoid hydration mismatch:
 * 1. i18n initializes with lng='pt' (same as server-rendered HTML)
 * 2. After mount, this provider reads localStorage and schedules a language
 *    switch via setTimeout(0) — deferred to the next macrotask so it never
 *    fires during React's hydration commit phase.
 * 3. The language change triggers a re-render with the correct translations.
 *
 * This causes a brief flash of PT content if the user has EN/ES saved,
 * but avoids hydration errors entirely.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const getDocumentLanguage = (lng: string) => {
      if (lng === 'en') return 'en-US';
      if (lng === 'es') return 'es-ES';
      return 'pt-BR';
    };

    const getRouteLanguage = () => {
      const htmlLang = getRouteHtmlLang(window.location.pathname);
      if (htmlLang === 'en-US') return 'en';
      if (htmlLang === 'es-ES') return 'es';
      return 'pt';
    };

    const isBlogRoute = () => {
      const pathname = window.location.pathname;
      return pathname === '/blog' || pathname.startsWith('/blog/') || pathname === '/en/blog' || pathname.startsWith('/en/blog/') || pathname === '/es/blog' || pathname.startsWith('/es/blog/');
    };

    // Persist future language changes to localStorage and update <html lang="">
    const handleLanguageChanged = (lng: string) => {
      localStorage.setItem(STORAGE_KEY, lng);
      document.documentElement.lang = getDocumentLanguage(lng);
    };

    i18n.on('languageChanged', handleLanguageChanged);

    // Defer the language switch to the next macrotask.
    // This guarantees React has fully committed the hydration before any
    // translation string changes, preventing DOM/vDOM mismatches.
    const timerId = setTimeout(() => {
      const saved = localStorage.getItem(STORAGE_KEY);
      let targetLang = isBlogRoute() ? getRouteLanguage() : 'pt';

      if (!isBlogRoute() && saved && ['pt', 'en', 'es'].includes(saved)) {
        targetLang = saved;
      } else if (!isBlogRoute()) {
        // Auto-detect browser language if no preference is stored
        const browserLang =
          navigator.language ||
          (navigator.languages && navigator.languages[0]) ||
          '';
        const cleanLang = browserLang.toLowerCase().split('-')[0];
        if (['pt', 'en', 'es'].includes(cleanLang)) {
          targetLang = cleanLang;
        }
      }

      if (targetLang !== i18n.language) {
        i18n.changeLanguage(targetLang);
      }
    }, 0);

    return () => {
      clearTimeout(timerId);
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  return <>{children}</>;
}
