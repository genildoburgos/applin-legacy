'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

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
  const searchParams = useSearchParams();

  const utmParams: UtmParams = useMemo(() => {
    const source = searchParams.get('utm_source');
    const medium = searchParams.get('utm_medium');
    const campaign = searchParams.get('utm_campaign');

    return {
      ...(source ? { utm_source: source } : {}),
      ...(medium ? { utm_medium: medium } : {}),
      ...(campaign ? { utm_campaign: campaign } : {}),
    };
  }, [searchParams]);

  const hasUtms = Object.keys(utmParams).length > 0;

  function buildCanvasUrl(overrides?: Partial<UtmParams>): string {
    const merged: UtmParams = { ...utmParams, ...overrides };
    const entries = Object.entries(merged).filter(([, v]) => Boolean(v));

    if (entries.length === 0) return '/canvas';

    const qs = entries.map(([k, v]) => `${k}=${encodeURIComponent(v!)}`).join('&');
    return `/canvas?${qs}`;
  }

  return { utmParams, hasUtms, buildCanvasUrl };
}
