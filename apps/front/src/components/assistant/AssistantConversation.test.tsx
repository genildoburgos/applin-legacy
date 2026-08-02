import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AssistantConversation } from './AssistantConversation';
import { loadAssistantSession } from '@/features/assistant/assistant.storage';

const translations: Record<string, string> = {
  'assistant.title': 'Orientador de currículo',
  'assistant.status': '2 perguntas · menos de 1 minuto',
  'assistant.botName': 'Orientador Applin',
  'assistant.userName': 'Você',
  'assistant.welcome': 'Olá! Vou fazer duas perguntas rápidas para preparar a melhor análise para o seu currículo. Em qual situação você está agora?',
  'assistant.quickOptionsLabel': 'Selecione uma opção para começar:',
  'assistant.typingLabel': 'Applin está preparando a resposta',
  'assistant.inputPlaceholder': 'Ou descreva sua situação em uma frase',
  'assistant.inputLabel': 'Descreva sua situação em uma frase',
  'assistant.disclaimerPrefix': 'Usamos suas respostas apenas para personalizar esta experiência.',
  'assistant.privacyLink': 'Política de Privacidade',
  'assistant.ctaSubtext': 'Sem cadastro. Você verá o resultado antes de pagar.',
  'assistant.progress.objective': 'Seu objetivo',
  'assistant.progress.context': 'Seu contexto',
  'assistant.progress.start': 'Começar análise',
  'assistant.actions.sendLabel': 'Enviar mensagem',
  'assistant.actions.closeLabel': 'Fechar assistente',
  'assistant.actions.backToSiteLabel': 'Voltar para o site',
  'assistant.actions.openMenuLabel': 'Abrir menu',
  'assistant.actions.menuBackLabel': 'Voltar para a conversa',
  'assistant.actions.startNewConversation': 'Começar nova conversa',
  'assistant.actions.restart': 'Recomeçar',
  'assistant.actions.restartLabel': 'Recomeçar orientação',
  'assistant.actions.restartConfirm': 'Recomeçar a orientação?',
  'assistant.options.estagio.label': '🎓 Busco estágio',
  'assistant.options.estagio.botReply': 'Vamos considerar projetos acadêmicos, cursos e competências, mesmo que você ainda não tenha experiência formal.',
  'assistant.options.primeiro-emprego.label': '💼 Busco meu primeiro emprego',
  'assistant.options.transicao.label': '🔄 Quero mudar de área',
  'assistant.options.programador.label': '💻 Procuro vaga em tecnologia',
  'assistant.options.gupy.label': '🎯 Quero preparar meu currículo para a Gupy',
  'assistant.options.geral.label': '✨ Quero uma análise geral',
  'assistant.questions.estagio.experience': 'Qual situação mais se parece com a sua?',
  'assistant.answers.estagio.noFormalExperience': 'Ainda não tenho experiência formal',
  'assistant.answers.estagio.academicProjects': 'Quero destacar projetos da faculdade',
  'assistant.answers.estagio.someExperience': 'Já tenho alguma experiência',
  'assistant.recommendations.estagio.botReply': 'Entendi. O Applin vai comparar seu currículo com a vaga, adaptar o conteúdo sem inventar informações e mostrar o resultado antes de qualquer pagamento.',
  'assistant.recommendations.estagio.actionLabel': 'Preparar meu currículo para estágio',
};

vi.mock('@/hooks/useSafeTranslation', () => ({
  useSafeTranslation: () => ({
    t: (key: string) => translations[key] ?? key,
    i18n: {
      language: 'pt',
    },
  }),
}));

vi.mock('@/hooks/useUtmParams', () => ({
  useUtmParams: () => ({
    buildCanvasUrl: ({ para, flow }: { para: string | null; flow: string }) => `/canvas?para=${para ?? ''}&flow=${flow}`,
  }),
}));

const { trackEventMock } = vi.hoisted(() => ({
  trackEventMock: vi.fn(),
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: trackEventMock,
}));

describe('AssistantConversation', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    trackEventMock.mockClear();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    window.history.pushState({}, '', '/assistente');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows a contextual close button in page and popup modes', () => {
    const { unmount } = render(<AssistantConversation mode="page" onClose={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Voltar para o site' })).toBeInTheDocument();

    unmount();

    render(<AssistantConversation mode="popup" onClose={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Fechar assistente' })).toBeInTheDocument();
  });

  it('reports the page close reason through analytics and callback', () => {
    const onClose = vi.fn();
    render(<AssistantConversation mode="page" onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Voltar para o site' }));

    expect(onClose).toHaveBeenCalledWith('header_close_click');
    expect(trackEventMock).toHaveBeenCalledWith(
      'assistant_abandoned',
      expect.objectContaining({
        assistant_mode: 'page',
        exit_reason: 'header_close_click',
        current_status: 'selecting-objective',
      })
    );
  });

  it('closes popup on Escape without page navigation', () => {
    const onClose = vi.fn();
    render(<AssistantConversation mode="popup" onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledWith('escape_key');
    expect(trackEventMock).toHaveBeenCalledWith(
      'assistant_closed',
      expect.objectContaining({
        assistant_mode: 'popup',
        close_reason: 'escape_key',
      })
    );
  });

  it('does not close the dedicated page on Escape', () => {
    const onClose = vi.fn();
    render(<AssistantConversation mode="page" onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).not.toHaveBeenCalled();
  });

  it('shows a typing indicator before the next assistant message', () => {
    render(<AssistantConversation mode="page" onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: '🎓 Busco estágio' }));

    expect(screen.getByRole('status', { name: 'Applin está preparando a resposta' })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(620);
    });

    expect(screen.queryByRole('status', { name: 'Applin está preparando a resposta' })).not.toBeInTheDocument();
    expect(screen.getByText(/Vamos considerar projetos acadêmicos/)).toBeInTheDocument();
  });

  it('uses the new automatic guidance copy and privacy disclaimer', () => {
    render(<AssistantConversation mode="popup" onClose={vi.fn()} />);

    expect(screen.getByText('Applin')).toBeInTheDocument();
    expect(screen.queryByText('2 perguntas · menos de 1 minuto')).not.toBeInTheDocument();
    expect(screen.getByText(/Usamos suas respostas apenas/)).toBeInTheDocument();
    expect(screen.queryByText('Online')).not.toBeInTheDocument();
    expect(screen.queryByText(/Conteúdo gerado por IA/)).not.toBeInTheDocument();
  });

  it('opens the header menu and starts a new conversation from it', async () => {
    vi.useRealTimers();
    render(<AssistantConversation mode="page" onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: '🎓 Busco estágio' }));

    await waitFor(() => {
      expect(screen.getByText(/Vamos considerar projetos acadêmicos/)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(loadAssistantSession()).not.toBeNull();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));

    expect(screen.getByRole('button', { name: 'Voltar para a conversa' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Começar nova conversa' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Começar nova conversa' }));

    expect(loadAssistantSession()).toBeNull();
    expect(screen.getByText(/Em qual situação você está agora/)).toBeInTheDocument();
  });

  it('does not render the old step progress bar', () => {
    render(<AssistantConversation mode="page" onClose={vi.fn()} />);

    expect(screen.queryByText('Seu objetivo')).not.toBeInTheDocument();
    expect(screen.queryByText('Seu contexto')).not.toBeInTheDocument();
    expect(screen.queryByText('Começar análise')).not.toBeInTheDocument();
  });
});
