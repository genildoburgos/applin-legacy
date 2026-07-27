'use client';

import { useEffect } from 'react';
import i18n from '@/i18n';
import { allowsStoredUiLanguage, getRouteHtmlLang, getRouteUiLanguage, isBlogRoute } from '@/lib/seo/route-locale';

const STORAGE_KEY = 'applin_lang';

/**
 * Client-side i18n provider.
 *
 * Strategy to avoid hydration mismatch:
 * 1. i18n initializes with lng='pt' (same as server-rendered HTML)
 * 2. After mount, this provider resolves the language allowed for the current
 *    route and schedules a switch via setTimeout(0) — deferred so it never
 *    fires during React's hydration commit phase.
 * 3. Public Portuguese routes stay in Portuguese; localized blog routes use
 *    their route locale; operational flows may reuse a manually saved language.
 *
 * Browser language is intentionally not used to translate public Portuguese
 * pages, because those pages have Portuguese canonical metadata and initial HTML.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const pathname = window.location.pathname;
    const routeUiLanguage = getRouteUiLanguage(pathname);
    const routeHtmlLang = getRouteHtmlLang(pathname);
    const canUseStoredLanguage = allowsStoredUiLanguage(pathname);

    const getDocumentLanguage = (lng: string) => {
      if (lng === 'en') return 'en-US' as const;
      if (lng === 'es') return 'es-ES' as const;
      return 'pt-BR';
    };

    const getTargetLanguage = () => {
      if (isBlogRoute(pathname)) return routeUiLanguage;
      if (!canUseStoredLanguage) return 'pt';

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'pt' || saved === 'en' || saved === 'es') {
        return saved;
      }

      return routeUiLanguage;
    };

    // Persist future language changes to localStorage and update <html lang="">
    const handleLanguageChanged = (lng: string) => {
      if (!canUseStoredLanguage && lng !== routeUiLanguage) {
        window.setTimeout(() => {
          if (i18n.language !== routeUiLanguage) {
            i18n.changeLanguage(routeUiLanguage);
          }
        }, 0);
        document.documentElement.lang = routeHtmlLang;
        return;
      }

      localStorage.setItem(STORAGE_KEY, lng);
      document.documentElement.lang = getDocumentLanguage(lng);
    };

    i18n.on('languageChanged', handleLanguageChanged);

    // Defer the language switch to the next macrotask.
    // This guarantees React has fully committed the hydration before any
    // translation string changes, preventing DOM/vDOM mismatches.
    const timerId = setTimeout(() => {
      const targetLang = getTargetLanguage();

      if (targetLang !== i18n.language) {
        i18n.changeLanguage(targetLang);
      } else {
        document.documentElement.lang = getDocumentLanguage(targetLang);
      }
    }, 0);

    return () => {
      clearTimeout(timerId);
      i18n.off('languageChanged', handleLanguageChanged);
    };
  }, []);

  return <>{children}</>;
}
