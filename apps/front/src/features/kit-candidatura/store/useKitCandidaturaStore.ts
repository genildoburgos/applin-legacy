import { create } from 'zustand';
import type { KitCandidaturaDraft, KitCandidaturaStep } from '../domain';
import { KIT_STEPS_ORDER } from '../domain';
import { saveDraft, loadDraft, clearDraft as clearDraftStorage } from '../storage/draftStorage';

export type GenerationStatus = 'idle' | 'queued' | 'processing' | 'completed' | 'failed' | 'timeout';

export interface KitCandidaturaStoreState {
  isModalOpen: boolean;
  draft: KitCandidaturaDraft;
  generationStatus: GenerationStatus;
  error: string | null;
  isHydrated: boolean;

  openModal: (email: string) => void;
  closeModal: () => void;
  setStep: (step: KitCandidaturaStep) => void;
  goNext: () => void;
  goBack: () => void;
  updateDraft: (partial: Partial<KitCandidaturaDraft>) => void;
  setGenerationStatus: (status: GenerationStatus) => void;
  setError: (message: string | null) => void;
  hydrateFromStorage: () => void;
  persistDraft: () => void;
  clearDraft: () => void;
  resetFlow: () => void;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function createInitialDraft(): KitCandidaturaDraft {
  const now = new Date().toISOString();
  return {
    email: '',
    situation: null,
    experienceType: null,
    jobDescription: '',
    resumeMode: null,
    resumeRawText: '',
    resumeFileBase64: null,
    resumeFileName: null,
    resumeFileMimeType: null,
    currentStep: 'email',
    draftId: null,
    publicEditToken: null,
    createIdempotencyKey: createIdempotencyKey(),
    finalizeIdempotencyKey: createIdempotencyKey(),
    pendingOrderId: null,
    createdAt: now,
    updatedAt: now,
  };
}

function getStepIndex(step: KitCandidaturaStep): number {
  return KIT_STEPS_ORDER.indexOf(step);
}

export const useKitCandidaturaStore = create<KitCandidaturaStoreState>((set, get) => ({
  isModalOpen: false,
  draft: createInitialDraft(),
  generationStatus: 'idle',
  error: null,
  isHydrated: false,

  openModal: (email: string) => {
    const { draft } = get();
    set({
      isModalOpen: true,
      draft: {
        ...draft,
        email,
        currentStep: 'situation',
        updatedAt: new Date().toISOString(),
      },
      error: null,
    });
    get().persistDraft();
  },

  closeModal: () => {
    set({ isModalOpen: false });
    get().persistDraft();
  },

  setStep: (step: KitCandidaturaStep) => {
    const { draft } = get();
    set({
      draft: {
        ...draft,
        currentStep: step,
        updatedAt: new Date().toISOString(),
      },
      error: null,
    });
  },

  goNext: () => {
    const { draft } = get();
    const currentIndex = getStepIndex(draft.currentStep);
    if (currentIndex < KIT_STEPS_ORDER.length - 1) {
      const nextStep = KIT_STEPS_ORDER[currentIndex + 1];
      set({
        draft: {
          ...draft,
          currentStep: nextStep,
          updatedAt: new Date().toISOString(),
        },
        error: null,
      });
      get().persistDraft();
    }
  },

  goBack: () => {
    const { draft } = get();
    const currentIndex = getStepIndex(draft.currentStep);
    // Prevent going back to 'email' step since email is collected in start section
    const minIndex = getStepIndex('situation');
    if (currentIndex > minIndex) {
      const prevStep = KIT_STEPS_ORDER[currentIndex - 1];
      set({
        draft: {
          ...draft,
          currentStep: prevStep,
          updatedAt: new Date().toISOString(),
        },
        error: null,
      });
    }
  },

  updateDraft: (partial: Partial<KitCandidaturaDraft>) => {
    const { draft } = get();
    set({
      draft: {
        ...draft,
        ...partial,
        updatedAt: new Date().toISOString(),
      },
    });
  },

  setGenerationStatus: (status: GenerationStatus) => {
    set({ generationStatus: status });
  },

  setError: (message: string | null) => {
    set({ error: message });
  },

  hydrateFromStorage: () => {
    const loaded = loadDraft();
    if (loaded) {
      set({ draft: loaded, isHydrated: true });
    } else {
      set({ isHydrated: true });
    }
  },

  persistDraft: () => {
    const { draft } = get();
    saveDraft(draft);
  },

  clearDraft: () => {
    clearDraftStorage();
    set({ draft: createInitialDraft(), generationStatus: 'idle', error: null });
  },

  resetFlow: () => {
    clearDraftStorage();
    set({
      isModalOpen: false,
      draft: createInitialDraft(),
      generationStatus: 'idle',
      error: null,
      isHydrated: true,
    });
  },
}));
