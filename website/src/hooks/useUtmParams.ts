'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  captureAttribution,
  getCurrentUtmParams,
  UTM_KEYS,
  type UtmParamKey,
} from '@/lib/attribution';

type UtmParams = Partial<Record<UtmParamKey, string>>;

function getPersonaFromPathname(pathname: string | null): string | undefined {
  if (!pathname) return undefined;
  const path = pathname.replace(/\/$/, '');

  if (
    path.endsWith('/curriculo-para-estagio') ||
    path.endsWith('/internship-resume-guide') ||
    path.endsWith('/curriculum-para-pasantia')
  ) {
    return 'estagio';
  }
  if (
    path.endsWith('/curriculo-programador-junior') ||
    path.endsWith('/junior-developer-resume') ||
    path.endsWith('/curriculum-programador-junior')
  ) {
    return 'programador';
  }
  if (
    path.endsWith('/curriculo-ats-gupy') ||
    path.endsWith('/curriculum-ats-evaluador')
  ) {
    return 'gupy';
  }
  if (
    path.endsWith('/curriculo-transicao-de-carreira') ||
    path.endsWith('/career-change-resume') ||
    path.endsWith('/cambio-de-carrera-curriculum')
  ) {
    return 'transicao';
  }
  if (
    path.endsWith('/curriculo-em-ingles') ||
    path.endsWith('/english-resume-guide') ||
    path.endsWith('/curriculum-en-ingles')
  ) {
    return 'ingles';
  }
  if (
    path.endsWith('/curriculo-primeiro-emprego') ||
    path.endsWith('/first-job-resume-guide') ||
    path.endsWith('/curriculum-primer-empleo')
  ) {
    return 'primeiro-emprego';
  }
  return undefined;
}

/**
 * Reads UTM parameters from the current URL and returns a helper
 * to build operational service links with those parameters propagated.
 *
 * @example
 * const { buildCanvasUrl } = useUtmParams();
 * // Current URL: /lp/instagram?utm_source=instagram&utm_medium=bio&utm_campaign=test
 * buildCanvasUrl() // => 'https://services.applin.com.br/servicos?utm_source=instagram&utm_medium=bio&utm_campaign=test'
 * buildCanvasUrl({ overrides: { utm_campaign: 'other' } }) // => 'https://services.applin.com.br/servicos?utm_source=instagram&utm_medium=bio&utm_campaign=other'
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
    if (!pathname) return 'pt';
    const normalizedPath = pathname.toLowerCase();
    if (normalizedPath === '/en' || normalizedPath.startsWith('/en/')) return 'en';
    if (normalizedPath === '/es' || normalizedPath.startsWith('/es/')) return 'es';
    return 'pt';
  }, [pathname]);

  function buildCanvasUrl(overrides?: Partial<UtmParams> & { lang?: string; para?: string | null; flow?: string }): string {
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

    // Resolve persona: explicit override > auto-detected > none
    const persona = overrides && overrides.para !== undefined
      ? overrides.para
      : getPersonaFromPathname(pathname);

    if (persona) {
      params.set('para', persona);
    }

    if (overrides?.flow) {
      params.set('flow', overrides.flow);
    }

    const query = params.toString();
    const servicesBase = process.env.NODE_ENV === 'test' ? '' : 'https://services.applin.com.br';
    return query ? `${servicesBase}/servicos?${query}` : `${servicesBase}/servicos`;
  }

  return { utmParams, hasUtms, buildCanvasUrl, isReady };
}
