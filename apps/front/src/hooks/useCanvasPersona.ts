'use client';

import { useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useEffect, useRef } from 'react';
import { trackEvent } from '@/lib/analytics';

import {
  type CanvasPersonaKey,
  VALID_PERSONAS,
  isValidPersona,
} from '@/config/canvas-personas';

export {
  type CanvasPersonaKey,
  VALID_PERSONAS,
  isValidPersona,
};

interface CanvasPersonaResult {
  title: string;
  subtitle: string;
  personaKey: CanvasPersonaKey | null;
}

/**
 * Reads `?para=<persona>` from the URL and returns personalised title/subtitle.
 * Falls back to the generic resume step copy when
 * the parameter is absent or unrecognised.
 *
 * Fires a single `canvas_viewed` analytics event on mount (with optional `persona` property).
 */
export function useCanvasPersona(): CanvasPersonaResult {
  const { t, i18n } = useTranslation();
  const searchParams = useSearchParams();

  const raw = searchParams?.get('para') ?? null;
  const personaKey: CanvasPersonaKey | null =
    raw && isValidPersona(raw) ? raw : null;

  const uiLocale = i18n.language.startsWith('en') ? 'en' : i18n.language.startsWith('es') ? 'es' : 'pt';
  const hasFiredViewedRef = useRef(false);

  useEffect(() => {
    if (hasFiredViewedRef.current) return;
    hasFiredViewedRef.current = true;

    trackEvent('canvas_viewed', {
      ...(personaKey ? { persona: personaKey } : {}),
      locale: uiLocale,
    });
  }, [personaKey, uiLocale]);

  if (!personaKey) {
    return {
      title: t('canvas.step1MainTitle'),
      subtitle: t('canvas.step1Support'),
      personaKey: null,
    };
  }

  return {
    title: t(`canvas.personas.${personaKey}.title`),
    subtitle: t(`canvas.personas.${personaKey}.subtitle`),
    personaKey,
  };
}
