import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ResultFlow from './ResultFlow';
import { readInputPayload } from './canvasRecovery';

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
  CANVAS_STATE_KEY: 'applin_canvas_resume_state',
}));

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

  it('allows canceling the resume generation', async () => {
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

    // Cancel button should be rendered
    const cancelButton = screen.getByRole('button', { name: 'generating.cancelButton' });
    expect(cancelButton).toBeInTheDocument();

    // Click cancel button
    cancelButton.click();

    // Verify router replacement to '/canvas'
    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/canvas');
    });
  });
});
