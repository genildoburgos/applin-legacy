'use client';

import { useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

export type CanvasPersonaKey =
  | 'estagio'
  | 'primeiro-emprego'
  | 'programador'
  | 'transicao'
  | 'design'
  | 'motorista'
  | 'ingles'
  | 'gupy'
  // Expanded personas
  | 'vendas'
  | 'rh'
  | 'marketing'
  | 'engenharia'
  | 'saude'
  | 'administrativo'
  | 'juridico'
  | 'educacao'
  | 'logistica'
  | 'concurso'
  | 'financeiro'
  | 'ti'
  | 'gastronomia'
  | 'autonomo'
  | 'linkedin';

const VALID_PERSONAS: ReadonlySet<CanvasPersonaKey> = new Set([
  'estagio',
  'primeiro-emprego',
  'programador',
  'transicao',
  'design',
  'motorista',
  'ingles',
  'gupy',
  // Expanded personas
  'vendas',
  'rh',
  'marketing',
  'engenharia',
  'saude',
  'administrativo',
  'juridico',
  'educacao',
  'logistica',
  'concurso',
  'financeiro',
  'ti',
  'gastronomia',
  'autonomo',
  'linkedin',
]);

export function isValidPersona(value: string): value is CanvasPersonaKey {
  return VALID_PERSONAS.has(value as CanvasPersonaKey);
}

interface CanvasPersonaResult {
  title: string;
  subtitle: string;
  personaKey: CanvasPersonaKey | null;
}

/**
 * Reads `?para=<persona>` from the URL and returns personalised title/subtitle.
 * Falls back to the generic `canvas.pageTitle` / `canvas.pageSubtitle` keys when
 * the parameter is absent or unrecognised.
 *
 * Fires a single `canvas_persona_view` analytics event on mount when a valid
 * persona is detected.
 */
export function useCanvasPersona(): CanvasPersonaResult {
  const { t } = useTranslation();
  const searchParams = useSearchParams();

  const raw = searchParams?.get('para') ?? null;
  const personaKey: CanvasPersonaKey | null =
    raw && isValidPersona(raw) ? raw : null;

  useEffect(() => {
    trackEvent('canvas_viewed', {
      ...(personaKey ? { persona: personaKey } : {}),
    });
  }, [personaKey]);

  if (!personaKey) {
    return {
      title: t('canvas.pageTitle'),
      subtitle: t('canvas.pageSubtitle'),
      personaKey: null,
    };
  }

  return {
    title: t(`canvas.personas.${personaKey}.title`),
    subtitle: t(`canvas.personas.${personaKey}.subtitle`),
    personaKey,
  };
}
