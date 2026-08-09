import { api } from '@/lib/api';
import {
  CANVAS_STATE_KEY,
  parseJsonObject,
  validateCanvasPersistedState,
  type CanvasPersistedState,
  type InputPayload,
  type PublicGenerateResponse,
  type PublicRecoveryResponse,
} from '@/features/canvas/domain';
import { clearInputPayload } from '@/components/canvas/canvasRecovery';

export function loadCanvasResultState(): CanvasPersistedState | null {
  if (typeof window === 'undefined') return null;

  try {
    const cached = localStorage.getItem(CANVAS_STATE_KEY);
    if (!cached) return null;

    const parsed = validateCanvasPersistedState(parseJsonObject(cached));
    if (!parsed) {
      localStorage.removeItem(CANVAS_STATE_KEY);
      return null;
    }

    return parsed;
  } catch (error) {
    console.error('Failed to parse cached canvas state', error);
    localStorage.removeItem(CANVAS_STATE_KEY);
    return null;
  }
}

export function saveCanvasResultState(state: CanvasPersistedState): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save canvas state to localStorage', error);
  }
}

export function updateCanvasResultState(
  updater: (currentState: CanvasPersistedState) => CanvasPersistedState,
): void {
  const currentState = loadCanvasResultState();
  if (!currentState) return;
  saveCanvasResultState(updater(currentState));
}

export function saveGeneratedCanvasResult(
  payload: InputPayload,
  response: PublicGenerateResponse,
): CanvasPersistedState {
  const stateToSave: CanvasPersistedState = {
    email: payload.email,
    resumeId: response.resumeId,
    publicEditToken: response.publicEditToken ?? '',
    previewData: response.previewData,
    originalData: response.originalData,
    analysisData: response.analysis ?? null,
    selectedTemplate: payload.selectedTemplate,
    targetLanguage: payload.targetLanguage,
    jobDescription: payload.jobDescription,
    access: response.access,
    savedAt: Date.now(),
  };

  saveCanvasResultState(stateToSave);
  clearInputPayload();
  return stateToSave;
}

export function saveRecoveredCanvasResult(
  response: PublicRecoveryResponse,
  publicEditToken: string,
): CanvasPersistedState {
  const selectedTemplate =
    typeof response.previewData.template_key === 'string' && response.previewData.template_key.trim().length > 0
      ? response.previewData.template_key
      : 'harvard';

  const stateToSave: CanvasPersistedState = {
    email: response.email,
    resumeId: response.resumeId,
    publicEditToken,
    previewData: response.previewData,
    originalData: response.originalData,
    analysisData: response.analysis ?? null,
    selectedTemplate,
    targetLanguage: response.targetLanguage || 'pt',
    jobDescription: response.jobDescription || '',
    access: response.access,
    savedAt: Date.now(),
  };

  saveCanvasResultState(stateToSave);
  return stateToSave;
}

export async function recoverPublicCanvasResult(
  resumeId: string,
  publicEditToken: string,
): Promise<PublicRecoveryResponse> {
  const { data } = await api.get<PublicRecoveryResponse>(`/resumes/public/${resumeId}`, {
    headers: {
      'x-resume-edit-token': publicEditToken,
    },
  });

  return data;
}

export function clearCanvasResultSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CANVAS_STATE_KEY);
  clearInputPayload();
}
