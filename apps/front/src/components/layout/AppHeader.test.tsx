import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppHeader } from './AppHeader';

const { pushMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
}));

const authState = {
  user: {
    id: 'user-1',
    nome: 'Genildo Silva',
    email: 'genildo@example.com',
    role: 'USER',
    isEmailConfirmed: true,
    avatarUrl: 'https://example.com/avatar.png' as string | undefined,
  },
  credits: 13,
  logout: vi.fn(),
};

const resumeListUiState = {
  searchTerm: '',
  setSearchTerm: vi.fn(),
};

const editorHeaderState = {
  actions: null,
};

vi.mock('next/navigation', () => ({
  usePathname: () => '/app/resumes',
  useRouter: () => ({
    push: pushMock,
  }),
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: typeof authState) => unknown) => selector(authState),
}));

vi.mock('@/store/resumeListUiStore', () => ({
  useResumeListUiStore: (selector: (state: typeof resumeListUiState) => unknown) =>
    selector(resumeListUiState),
}));

vi.mock('@/store/editorHeaderStore', () => ({
  useEditorHeaderStore: (selector: (state: typeof editorHeaderState) => unknown) =>
    selector(editorHeaderState),
}));

vi.mock('@/components/providers/ThemeProvider', () => ({
  useTheme: () => ({
    theme: 'light',
    setTheme: vi.fn(),
  }),
}));

vi.mock('@/components/curriculos/TemplatePickerModal', () => ({
  TemplatePickerModal: () => null,
}));

describe('AppHeader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authState.user.avatarUrl = 'https://example.com/avatar.png';
  });

  it('shows highlighted header CTA and opens new resume flow', () => {
    render(<AppHeader />);

    const ctaText = screen.getByText('Criar');
    const ctaButton = ctaText.closest('button');
    expect(ctaButton).toBeInTheDocument();

    fireEvent.click(ctaButton as HTMLElement);
    expect(pushMock).toHaveBeenCalledWith('/app/resumes/new');
  });

  it('renders Google avatar in header and account menu', () => {
    render(<AppHeader />);

    expect(screen.getByAltText('Avatar de Genildo')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu da conta' }));

    const avatars = screen.getAllByAltText('Avatar de Genildo');
    expect(avatars).toHaveLength(2);
  });

  it('falls back to initials when avatarUrl is missing', () => {
    authState.user.avatarUrl = undefined;

    render(<AppHeader />);

    expect(screen.queryByAltText('Avatar de Genildo')).not.toBeInTheDocument();
    expect(screen.getByText('GE')).toBeInTheDocument();
  });

  it('keeps credits chip linking to billing tab', () => {
    render(<AppHeader />);

    const billingLink = screen.getByRole('link', { name: /13/i });
    expect(billingLink).toHaveAttribute(
      'href',
      '/app/account?tab=billing&confirmPlans=1&plansSource=resumes_header_credits'
    );
  });
});
