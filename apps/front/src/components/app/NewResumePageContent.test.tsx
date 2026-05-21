import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NewResumePageContent } from './NewResumePageContent';

const { pushMock, replaceMock, setFlowStateMock, runGenerationMock, trackEventMock } =
  vi.hoisted(() => ({
    pushMock: vi.fn(),
    replaceMock: vi.fn(),
    setFlowStateMock: vi.fn(),
    runGenerationMock: vi.fn(),
    trackEventMock: vi.fn(),
  }));

const flowState = {
  fsmState: 'NEW_GENERATION',
  jobDescription: 'Descrição da vaga com conteúdo suficiente para teste',
  targetLanguage: 'pt' as const,
  selectedTemplate: 'harvard',
  error: null as string | null,
  setDraftFields: vi.fn(),
  persistDraft: vi.fn(),
  setError: vi.fn((message: string | null) => {
    flowState.error = message;
  }),
};

type HookProfile = {
  id: string;
  userId: string;
  masterData?: Record<string, unknown>;
  updatedAt: number;
};

const candidateProfileHookState = {
  profile: null as HookProfile | null,
  isLoading: false,
  isSaving: false,
  isExtractingProfileBase: false,
  error: null as string | null,
  loadProfile: vi.fn(),
  saveProfile: vi.fn(),
  extractBaseProfileFromPdf: vi.fn(),
};

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
  }),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: trackEventMock,
}));

vi.mock('@/store/curriculosFlowStore', () => {
  const hook = () => flowState;
  Object.assign(hook, {
    setState: setFlowStateMock,
  });
  return { useCurriculosFlowStore: hook };
});

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: { credits: number; creditsExpiry: null }) => unknown) =>
    selector({ credits: 5, creditsExpiry: null }),
}));

vi.mock('@/hooks/useResumeGeneration', () => ({
  useResumeGeneration: () => ({
    runGeneration: runGenerationMock,
    cancelGeneration: vi.fn(),
  }),
}));

vi.mock('@/hooks/useBillingCatalog', () => ({
  useBillingCatalog: () => ({
    offers: [],
    isLoading: false,
    error: null,
  }),
}));

vi.mock('@/hooks/useIntegratedCheckout', () => ({
  useIntegratedCheckout: () => ({
    isCheckoutOpen: false,
    setIsCheckoutOpen: vi.fn(),
    checkoutUrl: null,
    preferenceId: null,
    isProcessingPackage: null,
    startCheckout: vi.fn(),
  }),
}));

vi.mock('@/hooks/useCandidateProfile', () => ({
  useCandidateProfile: () => candidateProfileHookState,
}));

vi.mock('@/components/curriculos/GuidedHeroForm', () => ({
  __esModule: true,
  default: ({
    submitDisabled,
    onSubmit,
  }: {
    submitDisabled: boolean;
    onSubmit: () => void;
  }) => (
    <button
      data-testid="guided-submit"
      disabled={submitDisabled}
      onClick={onSubmit}
      type="button"
    >
      Gerar
    </button>
  ),
}));

vi.mock('./GeneratingState', () => ({
  GeneratingState: () => <div>GeneratingState</div>,
}));

vi.mock('@/components/curriculos/EditResumeModal', () => ({
  __esModule: true,
  default: () => null,
}));

vi.mock('@/components/billing/ContextualCreditPaywall', () => ({
  ContextualCreditPaywall: () => null,
}));

vi.mock('@/components/billing/IntegratedCheckoutSheet', () => ({
  IntegratedCheckoutSheet: () => null,
}));

describe('NewResumePageContent - base profile upload', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    flowState.fsmState = 'NEW_GENERATION';
    flowState.error = null;
    candidateProfileHookState.profile = null;
    candidateProfileHookState.error = null;
    candidateProfileHookState.isExtractingProfileBase = false;
    candidateProfileHookState.loadProfile.mockResolvedValue(null);
  });

  it('renders inline PDF upload CTA when base profile is not configured', () => {
    render(<NewResumePageContent />);

    expect(
      screen.getByRole('button', { name: 'Enviar PDF e criar Perfil Base' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('guided-submit')).toBeDisabled();
  });

  it('uploads PDF, saves profile, and enables generation', async () => {
    candidateProfileHookState.extractBaseProfileFromPdf.mockImplementation(async () => {
      const savedProfile = {
        id: 'candidate-1',
        userId: 'user-1',
        masterData: { summary: 'Extracted summary' },
        updatedAt: Date.now(),
      };
      candidateProfileHookState.profile = savedProfile;
      return savedProfile;
    });

    render(<NewResumePageContent />);

    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(['pdf'], 'cv.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(candidateProfileHookState.extractBaseProfileFromPdf).toHaveBeenCalledTimes(1);
    });
    expect(setFlowStateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        candidateId: 'candidate-1',
      }),
    );
    expect(
      screen.getByText('Perfil Base criado com sucesso a partir do PDF.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('guided-submit')).not.toBeDisabled();
  });

  it('shows explicit first-time rule error when extraction endpoint rejects', async () => {
    const firstTimeRuleMessage =
      'Seu Perfil Base ja foi configurado. A extração por PDF e permitida apenas na primeira configuracao.';

    candidateProfileHookState.extractBaseProfileFromPdf.mockImplementation(async () => {
      candidateProfileHookState.error = firstTimeRuleMessage;
      throw new Error('candidate_profile_extract_failed');
    });

    const { rerender } = render(<NewResumePageContent />);

    const fileInput = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(['pdf'], 'cv.pdf', { type: 'application/pdf' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(candidateProfileHookState.extractBaseProfileFromPdf).toHaveBeenCalledTimes(1);
    });

    rerender(<NewResumePageContent />);
    expect(screen.getByText(firstTimeRuleMessage)).toBeInTheDocument();
  });
});
