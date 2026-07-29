'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getRouteUiLanguage } from '@/lib/seo/route-locale';
import {
  captureAttribution,
  getCurrentUtmParams,
  UTM_KEYS,
  type UtmParamKey,
} from '@/lib/attribution';

type UtmParams = Partial<Record<UtmParamKey, string>>;

/**
 * Reads UTM parameters from the current URL and returns a helper
 * to build canvas/canvas links with those parameters propagated.
 *
 * @example
 * const { buildCanvasUrl } = useUtmParams();
 * // Current URL: /lp/instagram?utm_source=instagram&utm_medium=bio&utm_campaign=test
 * buildCanvasUrl() // => '/canvas?utm_source=instagram&utm_medium=bio&utm_campaign=test'
 * buildCanvasUrl({ overrides: { utm_campaign: 'other' } }) // => '/canvas?utm_source=instagram&utm_medium=bio&utm_campaign=other'
 */
export function useUtmParams() {
  const [utmParams, setUtmParams] = useState<UtmParams>({});
  const [isReady, setIsReady] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUtmParams(getCurrentUtmParams());
    setIsReady(true);
  }, []);

  const hasUtms = useMemo(() => Object.keys(utmParams).length > 0, [utmParams]);

  const currentLang = useMemo(() => {
    return pathname ? getRouteUiLanguage(pathname) : 'pt';
  }, [pathname]);

  function buildCanvasUrl(overrides?: Partial<UtmParams> & { lang?: string }): string {
    const merged: UtmParams = { ...utmParams, ...overrides };
    const params = new URLSearchParams();
    for (const key of UTM_KEYS) {
      const value = merged[key];
      if (value) params.set(key, value);
    }

    // Automatically propagate current language to the canvas URL if not default ('pt')
    const lang = overrides?.lang || (currentLang !== 'pt' ? currentLang : undefined);
    if (lang) {
      params.set('lang', lang);
    }

    const query = params.toString();
    return query ? `/canvas?${query}` : '/canvas';
  }

  return { utmParams, hasUtms, buildCanvasUrl, isReady };
}
