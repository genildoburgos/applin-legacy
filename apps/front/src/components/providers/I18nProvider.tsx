"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import i18n from "@/i18n";
import { allowsStoredUiLanguage, getRouteUiLanguage } from "@/lib/seo/route-locale";
import type { RouteHtmlLang, RouteUiLanguage } from "@/lib/seo/route-locale";

const STORAGE_KEY = "applin_lang";

function isSupportedUiLanguage(value: string | null): value is RouteUiLanguage {
  return value === "pt" || value === "en" || value === "es";
}

function getDocumentLanguage(lng: string): RouteHtmlLang {
  if (lng === "en" || lng.startsWith("en-")) return "en-US";
  if (lng === "es" || lng.startsWith("es-")) return "es-ES";
  return "pt-BR";
}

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
  const pathname = usePathname();
  const routeUiLanguage = getRouteUiLanguage(pathname);

  if (!allowsStoredUiLanguage(pathname) && i18n.language !== routeUiLanguage) {
    void i18n.changeLanguage(routeUiLanguage);
  }

  useEffect(() => {
    const canUseStoredLanguage = allowsStoredUiLanguage(pathname);

    const getTargetLanguage = (): RouteUiLanguage => {
      if (!canUseStoredLanguage) {
        return routeUiLanguage;
      }

      // Check URL query parameter (client-side only check to avoid SSR/hydration issues)
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      if (isSupportedUiLanguage(urlLang)) {
        return urlLang;
      }

      if (routeUiLanguage !== "pt") return routeUiLanguage;

      const saved = localStorage.getItem(STORAGE_KEY);
      if (isSupportedUiLanguage(saved)) {
        return saved;
      }

      return routeUiLanguage;
    };

    // Route-owned public pages always hydrate in their canonical language, but
    // a deliberate user click can still change the client UI without being
    // persisted or used for SEO metadata.
    const handleLanguageChanged = (lng: string) => {
      if (!isSupportedUiLanguage(lng)) {
        document.documentElement.lang = getDocumentLanguage(routeUiLanguage);
        return;
      }

      // Always save to localStorage if it's a supported language, so it persists!
      localStorage.setItem(STORAGE_KEY, lng);

      document.documentElement.lang = getDocumentLanguage(lng);
    };

    i18n.on("languageChanged", handleLanguageChanged);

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
      i18n.off("languageChanged", handleLanguageChanged);
    };
  }, [pathname, routeUiLanguage]);

  return <>{children}</>;
}
