'use client';

import { useEffect, useMemo, useState } from 'react';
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

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      captureAttribution();
      setUtmParams(getCurrentUtmParams());
      setIsReady(true);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, []);

  const hasUtms = useMemo(() => Object.keys(utmParams).length > 0, [utmParams]);

  function buildCanvasUrl(overrides?: Partial<UtmParams>): string {
    const merged: UtmParams = { ...utmParams, ...overrides };
    const params = new URLSearchParams();
    for (const key of UTM_KEYS) {
      const value = merged[key];
      if (value) params.set(key, value);
    }
    const query = params.toString();
    return query ? `/canvas?${query}` : '/canvas';
  }

  return { utmParams, hasUtms, buildCanvasUrl, isReady };
}
