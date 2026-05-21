import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SettingsState } from './SettingsState';

const {
  replaceMock,
  listUsersMock,
  getConfigMock,
  getHealthMock,
  getTelegramStatusMock,
  sendTelegramTestMock,
  getRecentOperationalEventsMock,
} = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  listUsersMock: vi.fn(),
  getConfigMock: vi.fn(),
  getHealthMock: vi.fn(),
  getTelegramStatusMock: vi.fn(),
  sendTelegramTestMock: vi.fn(),
  getRecentOperationalEventsMock: vi.fn(),
}));

const authState = {
  user: {
    id: 'user-1',
    nome: 'Admin User',
    email: 'admin@example.com',
    role: 'USER',
    isEmailConfirmed: true,
  },
  credits: 3,
  creditsExpiry: null,
};

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: replaceMock,
  }),
  useSearchParams: () => new URLSearchParams(''),
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector: (state: typeof authState) => unknown) => selector(authState),
}));

vi.mock('@/hooks/useProfileForm', () => ({
  useProfileForm: () => ({
    name: 'Admin User',
    setName: vi.fn(),
    email: 'admin@example.com',
    setEmail: vi.fn(),
    isSaving: false,
    isDirty: false,
    isValid: true,
    nameError: null,
    emailError: null,
    error: null,
    success: null,
    handleSave: vi.fn(),
    setError: vi.fn(),
  }),
}));

vi.mock('@/hooks/usePasswordForm', () => ({
  usePasswordForm: () => ({
    senhaAtual: '',
    setSenhaAtual: vi.fn(),
    novaSenha: '',
    setNovaSenha: vi.fn(),
    confirmarSenha: '',
    setConfirmarSenha: vi.fn(),
    isSaving: false,
    isDirty: false,
    isValid: false,
    error: null,
    success: null,
    passwordRules: { minLength: false, match: false, hasCurrent: false },
    showCurrentPassword: false,
    setShowCurrentPassword: vi.fn(),
    showNewPassword: false,
    setShowNewPassword: vi.fn(),
    showConfirmPassword: false,
    setShowConfirmPassword: vi.fn(),
    handleSave: vi.fn(),
    setError: vi.fn(),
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

vi.mock('@/components/providers/ThemeProvider', () => ({
  useTheme: () => ({
    theme: 'obsidian',
    resolvedTheme: 'obsidian',
    setTheme: vi.fn(),
  }),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('@/services/users.service', () => ({
  usersService: {
    listUsers: listUsersMock,
  },
}));

vi.mock('@/services/app.service', () => ({
  appService: {
    getConfig: getConfigMock,
  },
}));

vi.mock('@/services/health.service', () => ({
  healthService: {
    getStatus: getHealthMock,
  },
}));

vi.mock('@/services/admin-notifications.service', () => ({
  adminNotificationsService: {
    getTelegramStatus: getTelegramStatusMock,
    sendTelegramTest: sendTelegramTestMock,
    getRecentOperationalEvents: getRecentOperationalEventsMock,
  },
}));

vi.mock('@/components/billing/BillingCreditsSection', () => ({
  BillingCreditsSection: () => <div>BillingCreditsSection</div>,
}));

vi.mock('@/components/billing/IntegratedCheckoutSheet', () => ({
  IntegratedCheckoutSheet: () => <div>IntegratedCheckoutSheet</div>,
}));

vi.mock('@/components/app/SettingsFaq', () => ({
  SettingsFaq: () => <div>SettingsFaq</div>,
}));

describe('SettingsState admin section', () => {
  const openAdminSection = () => {
    fireEvent.click(screen.getByRole('button', { name: /Administracao/i }));
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hides Administracao section for non-admin users', () => {
    authState.user.role = 'USER';
    render(<SettingsState />);

    expect(screen.queryByText('Administracao')).not.toBeInTheDocument();
  });

  it('shows Administracao section for admin users', () => {
    authState.user.role = 'admin';
    render(<SettingsState />);

    expect(screen.getByText('Administracao')).toBeInTheDocument();
  });

  it('does not fetch admin data before explicit user action', () => {
    authState.user.role = 'admin';
    render(<SettingsState />);

    expect(listUsersMock).not.toHaveBeenCalled();
    expect(getConfigMock).not.toHaveBeenCalled();
    expect(getHealthMock).not.toHaveBeenCalled();
    expect(getTelegramStatusMock).not.toHaveBeenCalled();
    expect(getRecentOperationalEventsMock).not.toHaveBeenCalled();
  });

  it('loads users on demand and sends telegram test with success feedback', async () => {
    authState.user.role = 'admin';
    listUsersMock.mockResolvedValue({
      items: [
        {
          id: 'u1',
          nome: 'Maria',
          email: 'maria@example.com',
          role: 'USER',
          isEmailConfirmed: true,
        },
      ],
      totalUsers: 1,
      nextCursor: null,
    });
    sendTelegramTestMock.mockResolvedValue({
      sent: true,
      messageId: 55,
    });
    getTelegramStatusMock.mockResolvedValue({
      enabled: true,
      tokenConfigured: true,
      chatIdConfigured: true,
    });

    render(<SettingsState />);
    openAdminSection();

    const userCard = screen.getByText('Gestao de Usuarios').closest('[data-slot="card"]') as HTMLElement;
    if (!userCard) {
      throw new Error('User card not found');
    }
    fireEvent.click(within(userCard).getByRole('button', { name: 'Atualizar' }));

    await waitFor(() => {
      expect(listUsersMock).toHaveBeenCalled();
    });
    expect(screen.getByText(/Total na base:/)).toBeInTheDocument();

    const telegramCard = screen
      .getByText('Notificacoes Telegram')
      .closest('[data-slot="card"]') as HTMLElement;
    if (!telegramCard) {
      throw new Error('Telegram card not found');
    }

    fireEvent.click(within(telegramCard).getByRole('button', { name: 'Enviar teste' }));

    await waitFor(() => {
      expect(sendTelegramTestMock).toHaveBeenCalled();
    });
    expect(
      screen.getByText('Mensagem de teste enviada com sucesso (messageId: 55).'),
    ).toBeInTheDocument();
  });

  it('renders recent operational events list in admin section', async () => {
    authState.user.role = 'admin';
    getRecentOperationalEventsMock.mockResolvedValue([
      {
        timestamp: '2026-05-15T10:00:00.000Z',
        event: 'HTTP_EXCEPTION',
        level: 'error',
        message: 'INTERNAL_ERROR: Internal server error',
        requestId: 'req-ops-1',
        statusCode: 500,
      },
    ]);

    render(<SettingsState />);
    openAdminSection();

    expect(screen.getByText('Creditos e Faturamento')).toBeInTheDocument();
    expect(screen.getByText('Eventos Recentes')).toBeInTheDocument();

    const eventsCard = screen
      .getByText('Eventos Recentes')
      .closest('[data-slot="card"]') as HTMLElement;
    if (!eventsCard) {
      throw new Error('Events card not found');
    }
    expect(within(eventsCard).getByRole('button', { name: 'Atualizar' })).toBeInTheDocument();

    fireEvent.click(within(eventsCard).getByRole('button', { name: 'Atualizar' }));

    await waitFor(() => {
      expect(getRecentOperationalEventsMock).toHaveBeenCalledTimes(1);
    });

    expect(screen.getByText('HTTP_EXCEPTION | ERROR')).toBeInTheDocument();
    expect(screen.getByText('requestId: req-ops-1')).toBeInTheDocument();
  });

  it('toggles Configuracoes Gerais subsection visibility', () => {
    authState.user.role = 'admin';
    render(<SettingsState />);
    openAdminSection();

    expect(screen.getByText('Configuracoes Gerais')).toBeInTheDocument();
    expect(screen.getByText('Verifica configuracoes publicas ativas da aplicacao.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar secao de configuracoes gerais' }));
    expect(screen.queryByText('Verifica configuracoes publicas ativas da aplicacao.')).not.toBeInTheDocument();
  });
});
