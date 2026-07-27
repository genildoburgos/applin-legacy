import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslation as useI18nTranslation, type UseTranslationResponse } from 'react-i18next';
import i18n from '@/i18n';
import { getRouteUiLanguage } from '@/lib/seo/route-locale';

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Drop-in replacement for `useTranslation` that prevents hydration mismatches.
 *
 * Problem: i18n is a module singleton. After a client-side language change (e.g.
 * user picks "en"), `i18n.language` stays "en" for the entire JS bundle lifetime.
 * On a hard refresh (F5), the server renders HTML with "pt" translations, but
 * React's reconciler runs the client component tree with "en" → mismatch.
 *
 * Solution: On the very first render (before mount), this hook forces `t()` to
 * resolve against the "pt" locale AND reports `i18n.language` as "pt" — matching
 * SSR output exactly — then after mount it returns the real values, triggering a
 * normal (non-hydration) re-render with the correct language.
 *
 * Usage: just replace `useTranslation` with `useSafeTranslation`.
 */
export function useSafeTranslation(): UseTranslationResponse<'translation', undefined> {
  const result = useI18nTranslation();
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const pathname = usePathname();
  const routeLanguage = getRouteUiLanguage(pathname);

  if (routeLanguage !== 'pt') {
    const routeT = (key: string, options?: Record<string, unknown>) =>
      i18n.getFixedT(routeLanguage)(key, options);

    const routeI18n = new Proxy(result.i18n, {
      get(target, prop) {
        if (prop === 'language') return routeLanguage;
        const val = target[prop as keyof typeof target];
        return typeof val === 'function' ? (val as (...args: unknown[]) => unknown).bind(target) : val;
      },
    });

    return {
      ...result,
      t: routeT as typeof result.t,
      i18n: routeI18n,
    };
  }

  if (!mounted && i18n.language !== 'pt') {
    // Return a proxy that:
    // 1. resolves `t()` against the "pt" bundle (matches SSR HTML)
    // 2. exposes `i18n.language` as "pt" so any hook that branches on language
    //    (e.g. useSupportChannel) produces the same output as the server
    const ptT = (key: string, options?: Record<string, unknown>) =>
      i18n.getFixedT('pt')(key, options);

    const safeI18n = new Proxy(result.i18n, {
      get(target, prop) {
        if (prop === 'language') return 'pt';
        const val = target[prop as keyof typeof target];
        return typeof val === 'function' ? (val as (...args: unknown[]) => unknown).bind(target) : val;
      },
    });

    return {
      ...result,
      t: ptT as typeof result.t,
      i18n: safeI18n,
    };
  }

  return result;
}
