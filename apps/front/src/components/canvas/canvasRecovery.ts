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
