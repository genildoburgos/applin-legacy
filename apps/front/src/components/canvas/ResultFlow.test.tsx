import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ResultFlow from './ResultFlow';
import { readInputPayload } from './canvasRecovery';
import { billingService } from '@/services/billing.service';
import { trackEvent } from '@/lib/analytics';
import { api } from '@/lib/api';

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
  loadDraftFile: vi.fn().mockResolvedValue(null),
  loadCanvasFormDraft: vi.fn().mockReturnValue(null),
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
    preferenceId: 'pref_123',
  });
}

function mockPublicAccess(access: {
  offerCode: 'PDF_ONLY' | 'COMPLETE' | null;
  canDownloadPdf: boolean;
  canEditBasic: boolean;
  canEditFull: boolean;
  canChangeTemplate: boolean;
  canDownloadDocx: boolean;
  canViewFullReport: boolean;
}) {
  vi.mocked(api.get).mockResolvedValue({ data: access });
}

const unpaidAccess = {
  offerCode: null,
  canDownloadPdf: false,
  canEditBasic: true,
  canEditFull: false,
  canChangeTemplate: false,
  canDownloadDocx: false,
  canViewFullReport: false,
} as const;

describe('ResultFlow Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    getSearchParamMock.mockReturnValue(null);
    mockPublicAccess(unpaidAccess);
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
    expect(screen.getAllByText('generating.step1').length).toBeGreaterThan(0);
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

  it('starts COMPLETE checkout from the locked incorporated keywords card', async () => {
    seedCachedResult();
    mockCheckoutResponse();
    vi.mocked(readInputPayload).mockReturnValueOnce(null);

    render(<ResultFlow />);

    const keywordsCheckout = await screen.findByRole('button', {
      name: /canvas.keywordsInReport_count_3/,
    });
    fireEvent.click(keywordsCheckout);

    await waitFor(() => {
      expect(billingService.createPublicCheckout).toHaveBeenCalled();
    });

    const checkoutCall = vi.mocked(billingService.createPublicCheckout).mock.calls[0];
    expect(checkoutCall[12]).toBe('COMPLETE');
    expect(trackEvent).toHaveBeenCalledWith('editor_locked_tab_clicked', expect.objectContaining({
      offerCode: 'COMPLETE',
      origin: 'keywords_locked',
    }));
  });

  it('opens the editor on the basic section and locked tabs start COMPLETE checkout', async () => {
    seedCachedResult();
    mockCheckoutResponse();
    vi.mocked(readInputPayload).mockReturnValueOnce(null);

    render(<ResultFlow />);

    const editButton = await screen.findByRole('button', { name: /canvas.edit/ });
    fireEvent.click(editButton);

    expect(await screen.findByRole('tab', { name: /canvas.editorTabBasic/ })).toHaveAttribute('aria-selected', 'true');

    const experienceTab = screen.getByRole('tab', { name: /canvas.editorTabExperience/ });
    expect(experienceTab).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(experienceTab);

    await waitFor(() => {
      expect(billingService.createPublicCheckout).toHaveBeenCalled();
    });
    expect(vi.mocked(billingService.createPublicCheckout).mock.calls[0][12]).toBe('COMPLETE');
    expect(trackEvent).toHaveBeenCalledWith('editor_locked_tab_clicked', expect.objectContaining({
      offerCode: 'COMPLETE',
      origin: 'editor_tab_experience',
    }));
  });

  it('starts COMPLETE checkout when a different locked template is clicked without changing preview', async () => {
    seedCachedResult();
    mockCheckoutResponse();
    vi.mocked(readInputPayload).mockReturnValueOnce(null);

    render(<ResultFlow />);

    const templateButton = await screen.findByRole('button', { name: /canvas.template_harvard/ });
    fireEvent.click(templateButton);
    fireEvent.click(await screen.findByRole('button', { name: /Minimalist/ }));

    await waitFor(() => {
      expect(billingService.createPublicCheckout).toHaveBeenCalled();
    });
    expect(vi.mocked(billingService.createPublicCheckout).mock.calls[0][12]).toBe('COMPLETE');
    expect(trackEvent).toHaveBeenCalledWith('template_locked_clicked', expect.objectContaining({
      offerCode: 'COMPLETE',
      template: 'minimalist',
    }));
    expect(localStorage.getItem('applin_canvas_resume_state')).toContain('"selectedTemplate":"harvard"');
  });

  it('does not start checkout when the current template is clicked', async () => {
    seedCachedResult();
    mockCheckoutResponse();
    vi.mocked(readInputPayload).mockReturnValueOnce(null);

    render(<ResultFlow />);

    const templateButton = await screen.findByRole('button', { name: /canvas.template_harvard/ });
    fireEvent.click(templateButton);
    fireEvent.click(await screen.findByRole('button', { name: /^Harvard/ }));

    expect(billingService.createPublicCheckout).not.toHaveBeenCalled();
  });
});
