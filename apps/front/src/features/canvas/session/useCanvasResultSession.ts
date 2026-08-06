import { useCallback } from 'react';
import type { CanvasPersistedState, InputPayload } from '@/features/canvas/domain';
import { readInputPayload } from '@/components/canvas/canvasRecovery';
import { loadCanvasResultState } from './canvas-session.service';

interface SearchParamsReader {
  get(name: string): string | null;
}

export type CanvasResultSessionSource =
  | {
      type: 'url-recovery';
      resumeId: string;
      publicEditToken: string;
    }
  | {
      type: 'local-result';
      state: CanvasPersistedState;
    }
  | {
      type: 'input-payload';
      payload: InputPayload;
    }
  | {
      type: 'redirect';
    };

export function resolveCanvasResultSession(searchParams: SearchParamsReader): CanvasResultSessionSource {
  const urlResumeId = searchParams.get('resumeId');
  const urlToken = searchParams.get('token');

  if (urlResumeId && urlToken) {
    return {
      type: 'url-recovery',
      resumeId: urlResumeId,
      publicEditToken: urlToken,
    };
  }

  const cached = loadCanvasResultState();
  if (cached) {
    return {
      type: 'local-result',
      state: cached,
    };
  }

  const payload = readInputPayload();
  if (payload) {
    return {
      type: 'input-payload',
      payload,
    };
  }

  return { type: 'redirect' };
}

export function useCanvasResultSession(searchParams: SearchParamsReader) {
  return useCallback(() => resolveCanvasResultSession(searchParams), [searchParams]);
}
