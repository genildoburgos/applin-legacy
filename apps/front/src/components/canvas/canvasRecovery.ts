import { INPUT_PAYLOAD_KEY, InputPayload } from './resultTypes';

export const CANVAS_STATE_KEY = 'applin_canvas_resume_state';
export const PUBLIC_RECOVERY_EXPIRED_MESSAGE =
  'Esta versao otimizada expirou e precisa ser gerada novamente para continuar.';

interface StatusErrorShape {
  response?: {
    status?: number;
  };
}

export function isExpiredPublicRecoveryError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }

  return (error as StatusErrorShape).response?.status === 410;
}

export function stripRecoveryParams(search: string): string {
  const params = new URLSearchParams(search);
  params.delete('resumeId');
  params.delete('token');

  const nextQuery = params.toString();
  return `/canvas${nextQuery ? `?${nextQuery}` : ''}`;
}

export function clearPersistedCanvasRecoveryState(
  storage: Pick<Storage, 'removeItem'>,
): void {
  storage.removeItem(CANVAS_STATE_KEY);
}

// Write (on Canvas_Form submit)
export function persistInputPayload(payload: InputPayload): void {
  localStorage.setItem(INPUT_PAYLOAD_KEY, JSON.stringify(payload));
}

// Read (on Result_Page mount)
export function readInputPayload(): InputPayload | null {
  const raw = localStorage.getItem(INPUT_PAYLOAD_KEY);
  if (!raw) return null;
  const parsed: InputPayload = JSON.parse(raw);
  // TTL check: 10 minutes max (input should be consumed quickly)
  const TTL_MS = 10 * 60 * 1000;
  if (Date.now() - parsed.savedAt > TTL_MS) {
    localStorage.removeItem(INPUT_PAYLOAD_KEY);
    return null;
  }
  return parsed;
}

// Cleanup (after successful generation)
export function clearInputPayload(): void {
  localStorage.removeItem(INPUT_PAYLOAD_KEY);
}
