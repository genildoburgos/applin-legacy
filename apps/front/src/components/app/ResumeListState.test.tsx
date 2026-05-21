import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResumeListState } from './ResumeListState';

const { pushMock, replaceMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  replaceMock: vi.fn(),
}));

const controllerState = {
  resumes: [
    {
      id: 'resume-1',
      jobTitle: 'Frontend Engineer',
    },
  ],
  rawResumesCount: 1,
  isLoading: false,
  error: null as string | null,
  setSearchTerm: vi.fn(),
  sortBy: 'latest' as const,
  setSortBy: vi.fn(),
  handleView: vi.fn(),
  handleEdit: vi.fn(),
  prepareRegeneration: vi.fn(),
  handleDownload: vi.fn(async () => ({ success: true })),
  initiateDelete: vi.fn(),
  confirmDelete: vi.fn(),
  cancelDelete: vi.fn(),
  resumeToDelete: null,
  isDeleting: false,
  refresh: vi.fn(),
};

const authState = {
  user: { id: 'user-1' },
  credits: 5,
  creditsExpiry: null,
  fetchCredits: vi.fn(),
};

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
  }),
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('./resume-list/useResumeListController', () => ({
  useResumeListController: () => controllerState,
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: typeof authState) => unknown) => selector(authState),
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

vi.mock('@/hooks/usePostGenerationAnalysis', () => ({
  usePostGenerationAnalysis: vi.fn(),
}));

vi.mock('@/hooks/usePolling', () => ({
  usePolling: vi.fn(),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('./resume-list/ResumeCard', () => ({
  ResumeCard: () => <div>ResumeCard</div>,
}));

vi.mock('./resume-list/ResumeListToolbar', () => ({
  ResumeListToolbar: () => <div>ResumeListToolbar</div>,
}));

vi.mock('./resume-list/DeleteConfirmationModal', () => ({
  DeleteConfirmationModal: () => null,
}));

vi.mock('./EmptyState', () => ({
  EmptyState: () => <div>EmptyState</div>,
}));

vi.mock('./ErrorState', () => ({
  ErrorState: () => <div>ErrorState</div>,
}));

vi.mock('@/components/billing/ContextualCreditPaywall', () => ({
  ContextualCreditPaywall: () => null,
}));

vi.mock('@/components/billing/IntegratedCheckoutSheet', () => ({
  IntegratedCheckoutSheet: () => null,
}));

describe('ResumeListState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    controllerState.resumes = [
      {
        id: 'resume-1',
        jobTitle: 'Frontend Engineer',
      },
    ];
    controllerState.rawResumesCount = 1;
    controllerState.isLoading = false;
    controllerState.error = null;
  });

  it('renders the page CTA and navigates to new resume flow', () => {
    render(<ResumeListState />);

    const ctaButton = screen.getByRole('button', { name: 'Novo currículo' });
    fireEvent.click(ctaButton);

    expect(pushMock).toHaveBeenCalledWith('/app/resumes/new');
  });

  it('renders only empty state for users without resumes', () => {
    controllerState.resumes = [];
    controllerState.rawResumesCount = 0;

    render(<ResumeListState />);

    expect(screen.getByText('EmptyState')).toBeInTheDocument();
    expect(screen.queryByText('Seus currículos')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Novo currículo' })).not.toBeInTheDocument();
  });

  it('keeps list header and internal CTA when user has resumes', () => {
    render(<ResumeListState />);

    expect(screen.getByText('Seus currículos')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Novo currículo' })).toBeInTheDocument();
  });
});
