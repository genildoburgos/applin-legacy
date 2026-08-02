import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CanvasFlow from './CanvasFlow';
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
  usePathname: () => '/canvas',
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      if (params?.defaultValue) return params.defaultValue;
      if (key === 'canvas.stepCv') return '1 Currículo';
      if (key === 'canvas.stepJob') return '2 Vaga';
      if (key === 'canvas.stepAnalysis') return '3 Resultado';
      return key;
    },
    i18n: {
      language: 'pt',
    },
  }),
  Trans: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('./canvasRecovery', () => ({
  loadCanvasFormDraft: vi.fn().mockReturnValue(null),
  saveCanvasFormDraft: vi.fn(),
  loadDraftFile: vi.fn().mockResolvedValue(null),
  saveDraftFile: vi.fn(),
  clearDraftFile: vi.fn(),
  persistInputPayload: vi.fn(),
  CANVAS_STATE_KEY: 'test_key',
}));

describe('CanvasFlow Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getSearchParamMock.mockReturnValue(null);
  });

  it('renders initial state in step 1 (resume)', async () => {
    render(<CanvasFlow />);

    await waitFor(() => {
      expect(screen.getByText('Comece enviando seu currículo atual')).toBeInTheDocument();
    });
  });

  it('shows continue button when text resume is entered and transitions to step 2 on click', async () => {
    render(<CanvasFlow />);

    const textBtns = screen.getAllByRole('button', { name: 'form.text' });
    fireEvent.click(textBtns[0]);

    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, { target: { value: 'João da Silva - Desenvolvedor Web' } });

    // Continue button should be present and enabled
    const continueBtn = screen.getAllByRole('button', { name: 'Continuar' })[0];
    expect(continueBtn).not.toBeDisabled();

    fireEvent.click(continueBtn);

    // Should transition to Step 2
    await waitFor(() => {
      expect(screen.getByText('Agora, adicione a vaga desejada')).toBeInTheDocument();
    });
  });

  it('enables generate CTA in step 2 when all fields are valid and triggers generation', async () => {
    render(<CanvasFlow />);

    // Step 1: Add resume and continue
    const textBtns = screen.getAllByRole('button', { name: 'form.text' });
    fireEvent.click(textBtns[0]);
    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, {
      target: { value: 'João da Silva - Desenvolvedor Web' },
    });

    const continueBtn = screen.getAllByRole('button', { name: 'Continuar' })[0];
    fireEvent.click(continueBtn);

    // Step 2: Add job and email
    const jobInput = await screen.findByPlaceholderText('form.jobPlaceholder');
    fireEvent.change(jobInput, {
      target: { value: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind.' },
    });

    const emailInput = screen.getByPlaceholderText('canvas.emailPlaceholder');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

    await waitFor(() => {
      const ctaBtn = screen.getByRole('button', { name: 'Analisar meu currículo para esta vaga' });
      expect(ctaBtn).not.toBeDisabled();
    });

    const ctaBtn = screen.getByRole('button', { name: 'Analisar meu currículo para esta vaga' });
    fireEvent.click(ctaBtn);

    await waitFor(() => {
      expect(trackEvent).toHaveBeenCalledWith(
        'cv_optimization_started_form',
        expect.objectContaining({
          locale: 'pt',
          resume_mode: 'text',
        })
      );
      expect(pushMock).toHaveBeenCalledWith('/canvas/resultado');
    });
  });

  it('emits completion analytics events once per transition', async () => {
    render(<CanvasFlow />);

    const textBtns = screen.getAllByRole('button', { name: 'form.text' });
    fireEvent.click(textBtns[0]);
    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, {
      target: { value: 'João da Silva - Desenvolvedor Web' },
    });

    await waitFor(() => {
      expect(trackEvent).toHaveBeenCalledWith(
        'canvas_resume_completed',
        expect.objectContaining({ resume_mode: 'text' })
      );
    });

    // Type more in CV - event shouldn't re-fire
    const initialCallCount = (trackEvent as ReturnType<typeof vi.fn>).mock.calls.filter(
      (call) => call[0] === 'canvas_resume_completed'
    ).length;

    fireEvent.change(cvInput, {
      target: { value: 'João da Silva - Desenvolvedor Web Otimizado' },
    });

    const newCallCount = (trackEvent as ReturnType<typeof vi.fn>).mock.calls.filter(
      (call) => call[0] === 'canvas_resume_completed'
    ).length;

    expect(newCallCount).toBe(initialCallCount);
  });
});
