import { create } from 'zustand';
import {
  DraftFileMeta,
  PersistedDraft,
  clearPersistedDraft,
  clearDraftFile,
  loadPersistedDraft,
  recoverDraftFile,
  savePersistedDraft,
} from '@/lib/draftStorage';

export type CurriculosFlowState =
  | 'IDLE_DRAFT'
  | 'BOOTSTRAPPING'
  | 'ANALYZING'
  | 'GENERATING'
  | 'RENDERING'
  | 'REVIEW_MODE'
  | 'EMPTY_STATE'
  | 'RESUME_LIST'
  | 'RESUME_PREVIEW'
  | 'PAYWALL'
  | 'RECOVERY_SYNC'
  | 'FINAL_GEN'
  | 'SETTINGS'
  | 'NEW_GENERATION'
  | 'ERROR';

interface CurriculosFlowStore {
  fsmState: CurriculosFlowState;
  draftId: string;
  candidateId: string | null;
  resumeId: string | null;
  file: File | null;
  sourceFileMeta: DraftFileMeta | null;
  sourceMode: 'file' | 'rawText' | null;
  rawText: string;
  jobDescription: string;
  targetLanguage: 'pt';
  selectedTemplate: string;
  previewData: Record<string, unknown> | null;
  inlineEdits: Record<string, unknown>;
  warnings: string[];
  error: string | null;
  isHydrated: boolean;

  setFsmState: (state: CurriculosFlowState) => void;
  setDraftFields: (payload: Partial<Pick<
    CurriculosFlowStore,
    'jobDescription' | 'rawText' | 'sourceMode' | 'targetLanguage' | 'selectedTemplate' | 'previewData' | 'inlineEdits'
  >>) => void;
  setFileState: (file: File | null, meta: DraftFileMeta | null) => void;
  setGenerationResult: (payload: {
    candidateId: string;
    resumeId: string;
    previewData: Record<string, unknown>;
    warnings?: string[];
  }) => void;
  setError: (message: string | null) => void;
  hydrateFromStorage: () => Promise<void>;
  persistDraft: () => void;
  clearDraft: () => Promise<void>;
  resetFlow: () => void;
}

function createDraftId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `draft-${Date.now()}`;
}

const initialState = {
  fsmState: 'IDLE_DRAFT' as CurriculosFlowState,
  draftId: createDraftId(),
  candidateId: null,
  resumeId: null,
  file: null,
  sourceFileMeta: null,
  sourceMode: null as 'file' | 'rawText' | null,
  rawText: '',
  jobDescription: '',
  targetLanguage: 'pt' as const,
  selectedTemplate:
    'harvard' as
      | 'harvard'
      | 'minimalist'
      | 'professional'
      | 'linkedin'
      | 'modern',
  previewData: null as Record<string, unknown> | null,
  inlineEdits: {} as Record<string, unknown>,
  warnings: [] as string[],
  error: null as string | null,
  isHydrated: false,
};

export const useCurriculosFlowStore = create<CurriculosFlowStore>((set, get) => ({
  ...initialState,

  setFsmState: (state) => set({ fsmState: state }),

  setDraftFields: (payload) => set(payload),

  setFileState: (file, meta) =>
    set({
      file,
      sourceFileMeta: meta,
      sourceMode: file ? 'file' : get().sourceMode,
    }),

  setGenerationResult: ({ candidateId, resumeId, previewData, warnings }) =>
    set({
      candidateId,
      resumeId,
      previewData,
      warnings: warnings ?? [],
      fsmState: 'REVIEW_MODE',
      error: null,
    }),

  setError: (message) => set({ error: message, fsmState: message ? 'ERROR' : get().fsmState }),

  hydrateFromStorage: async () => {
    const persisted = loadPersistedDraft();
    if (!persisted) {
      set({ isHydrated: true });
      return;
    }

    const file = await recoverDraftFile(persisted.sourceFileMeta);
    set({
      draftId: persisted.draftId,
      fsmState: persisted.fsmState as CurriculosFlowState,
      candidateId: persisted.candidateId,
      resumeId: persisted.resumeId,
      jobDescription: persisted.jobDescription,
      targetLanguage: 'pt',
      selectedTemplate: persisted.selectedTemplate as CurriculosFlowStore['selectedTemplate'],
      rawText: persisted.rawText,
      sourceMode: persisted.sourceMode,
      sourceFileMeta: persisted.sourceFileMeta,
      file,
      previewData: persisted.previewData,
      inlineEdits: persisted.inlineEdits,
      isHydrated: true,
    });
  },

  persistDraft: () => {
    const state = get();
    const payload: Omit<PersistedDraft, 'savedAt' | 'expiresAt' | 'version'> = {
      draftId: state.draftId,
      fsmState: state.fsmState,
      candidateId: state.candidateId,
      resumeId: state.resumeId,
      jobDescription: state.jobDescription,
      targetLanguage: state.targetLanguage,
      selectedTemplate: state.selectedTemplate,
      rawText: state.rawText,
      sourceMode: state.sourceMode,
      sourceFileMeta: state.sourceFileMeta,
      previewData: state.previewData,
      inlineEdits: state.inlineEdits,
    };
    savePersistedDraft(payload);
  },

  clearDraft: async () => {
    const state = get();
    await clearDraftFile(state.sourceFileMeta);
    clearPersistedDraft();
    set({
      ...initialState,
      draftId: createDraftId(),
      isHydrated: true,
    });
  },

  resetFlow: () => {
    const state = get();
    state.clearDraft();
    set({
      ...initialState,
      draftId: createDraftId(),
      fsmState: 'NEW_GENERATION',
      isHydrated: true,
    });
  },
}));
