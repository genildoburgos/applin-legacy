import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ResultFlow from './ResultFlow';
import { readInputPayload } from './canvasRecovery';
import { billingService } from '@/services/billing.service';
import { trackEvent } from '@/lib/analytics';

const pushMock = vi.fn();
const replaceMock = vi.fn();
const getSearchParamMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
  }),
  useSearchParams: () => ({
    get: getSearchParamMock,
  }),
  usePathname: () => '/canvas/resultado',
}));

vi.mock('react-i18next', () => ({
  initReactI18next: {
    type: '3rdParty',
    init: vi.fn(),
  },
  useTranslation: () => ({
    t: (key: string, options?: { count?: number }) => {
      if (options && options.count !== undefined) {
        return `${key}_count_${options.count}`;
      }
      return key;
    },
    i18n: {
      language: 'pt',
    },
  }),
  Trans: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('@/lib/api', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
    patch: vi.fn(),
  },
}));

vi.mock('@/services/billing.service', () => ({
  billingService: {
    createPublicCheckout: vi.fn(),
  },
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
  identifyUser: vi.fn(),
}));

vi.mock('@/hooks/useBillingCatalog', () => ({
  useBillingCatalog: () => ({
    config: {
      microSaasPrice: 9.9,
    },
    loading: false,
  }),
}));

vi.mock('./canvasRecovery', () => ({
  readInputPayload: vi.fn(),
  clearInputPayload: vi.fn(),
  clearDraftExtractionState: vi.fn(),
  CANVAS_STATE_KEY: 'applin_canvas_resume_state',
}));

function seedCachedResult() {
  localStorage.setItem('applin_canvas_resume_state', JSON.stringify({
    email: 'user@example.com',
    resumeId: 'resume_123',
    publicEditToken: 'edit_token_123',
    previewData: {
      name: 'User Example',
      template_key: 'harvard',
      skills: ['TypeScript', 'React', 'ATS'],
    },
    analysisData: {
      alignmentScore: 82,
      resultSummary: 'Resumo do resultado',
      improvements: [
        { title: 'Melhoria 1', description: 'Descrição 1' },
      ],
    },
    selectedTemplate: 'harvard',
    targetLanguage: 'pt',
    jobDescription: 'Job requirements',
    savedAt: Date.now(),
  }));
}

function mockCheckoutResponse() {
  vi.mocked(billingService.createPublicCheckout).mockResolvedValue({
    initPoint: '/pedido/ord_123',
    orderId: 'ord_123',
  });
}

describe('ResultFlow Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    getSearchParamMock.mockReturnValue(null);
  });

  it('redirects to /canvas on mount if no InputPayload and no recovery params', async () => {
    vi.mocked(readInputPayload).mockReturnValueOnce(null);

    render(<ResultFlow />);

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/canvas');
    });
  });

  it('displays skeleton loaders while generating results', async () => {
    // Mock valid InputPayload to trigger generation
    vi.mocked(readInputPayload).mockReturnValueOnce({
      email: 'user@example.com',
      rawText: 'Resume content',
      fileBase64: null,
      fileName: null,
      fileMimeType: null,
      jobDescription: 'Job requirements',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      savedAt: Date.now(),
    });

    render(<ResultFlow />);

    // Skeletons are visible during loading
    expect(screen.getByText('generating.loadingTitle')).toBeInTheDocument();
  });

  it('does not show a cancel button while generating results', async () => {
    vi.mocked(readInputPayload).mockReturnValueOnce({
      email: 'user@example.com',
      rawText: 'Resume content',
      fileBase64: null,
      fileName: null,
      fileMimeType: null,
      jobDescription: 'Job requirements',
      selectedTemplate: 'harvard',
      targetLanguage: 'pt',
      savedAt: Date.now(),
    });

    render(<ResultFlow />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('generating.resumeCompletenessTip')).toBeInTheDocument();
  });

  it('starts COMPLETE checkout directly from the primary result CTA', async () => {
    seedCachedResult();
    mockCheckoutResponse();
    vi.mocked(readInputPayload).mockReturnValueOnce(null);

    render(<ResultFlow />);

    const completeCtas = await screen.findAllByRole('button', {
      name: /canvas.unlockCompleteResumePrice/,
    });
    fireEvent.click(completeCtas[0]);

    await waitFor(() => {
      expect(billingService.createPublicCheckout).toHaveBeenCalled();
    });

    const checkoutCall = vi.mocked(billingService.createPublicCheckout).mock.calls[0];
    expect(checkoutCall[12]).toBe('COMPLETE');
    expect(trackEvent).toHaveBeenCalledWith('click_complete_1900', expect.objectContaining({
      offerCode: 'COMPLETE',
      resumeId: 'resume_123',
    }));
    expect(trackEvent).toHaveBeenCalledWith('payment_started', expect.objectContaining({
      offerCode: 'COMPLETE',
    }));
    expect(trackEvent).toHaveBeenCalledWith('checkout_started', expect.objectContaining({
      offerCode: 'COMPLETE',
    }));
    expect(trackEvent).not.toHaveBeenCalledWith('offer_selected', expect.anything());
  });

  it('starts PDF_ONLY checkout directly from the downsell button and never sends COMPLETE', async () => {
    seedCachedResult();
    mockCheckoutResponse();
    vi.mocked(readInputPayload).mockReturnValueOnce(null);

    render(<ResultFlow />);

    const pdfOnlyCta = await screen.findByRole('button', {
      name: /canvas.pdfOnlyDownsellCta/,
    });
    fireEvent.click(pdfOnlyCta);

    await waitFor(() => {
      expect(billingService.createPublicCheckout).toHaveBeenCalled();
    });

    const checkoutCall = vi.mocked(billingService.createPublicCheckout).mock.calls[0];
    expect(checkoutCall[12]).toBe('PDF_ONLY');
    expect(checkoutCall[7]).toBeUndefined();
    expect(checkoutCall[12]).not.toBe('COMPLETE');
    expect(trackEvent).toHaveBeenCalledWith('click_pdf_990', expect.objectContaining({
      offerCode: 'PDF_ONLY',
      resumeId: 'resume_123',
    }));
    expect(trackEvent).toHaveBeenCalledWith('payment_started', expect.objectContaining({
      offerCode: 'PDF_ONLY',
    }));
    expect(trackEvent).toHaveBeenCalledWith('checkout_started', expect.objectContaining({
      offerCode: 'PDF_ONLY',
    }));
    expect(trackEvent).not.toHaveBeenCalledWith('offer_selected', expect.anything());
  });
});
