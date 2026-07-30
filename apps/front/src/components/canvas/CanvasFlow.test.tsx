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

  it('renders initial state with missing resume CTA priority', async () => {
    render(<CanvasFlow />);

    await waitFor(() => {
      expect(screen.getByText('Adicione seu currículo para continuar')).toBeInTheDocument();
    });
  });

  it('updates CTA priority to missing job when resume is entered', async () => {
    render(<CanvasFlow />);

    const textBtns = screen.getAllByRole('button', { name: 'form.text' });
    fireEvent.click(textBtns[0]);

    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, { target: { value: 'João da Silva - Desenvolvedor Web' } });

    await waitFor(() => {
      expect(screen.getByText('Adicione a vaga para continuar')).toBeInTheDocument();
    });
  });

  it('updates CTA priority to missing email when job is entered but email is invalid', async () => {
    render(<CanvasFlow />);

    // Add resume
    const textBtns = screen.getAllByRole('button', { name: 'form.text' });
    fireEvent.click(textBtns[0]);
    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, {
      target: { value: 'João da Silva - Desenvolvedor Web' },
    });

    // Add job
    const jobInput = screen.getByPlaceholderText('form.jobPlaceholder');
    fireEvent.change(jobInput, {
      target: { value: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind' },
    });

    await waitFor(() => {
      expect(screen.getByText('Informe um e-mail válido para continuar')).toBeInTheDocument();
    });
  });

  it('enables ready CTA when all fields are valid and triggers generation without double confirmation modal', async () => {
    render(<CanvasFlow />);

    // Add resume
    const textBtns = screen.getAllByRole('button', { name: 'form.text' });
    fireEvent.click(textBtns[0]);
    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, {
      target: { value: 'João da Silva - Desenvolvedor Web' },
    });

    // Add job
    fireEvent.change(screen.getByPlaceholderText('form.jobPlaceholder'), {
      target: { value: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind' },
    });

    // Add valid email
    const emailInput = screen.getByPlaceholderText('canvas.emailPlaceholder');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

    await waitFor(() => {
      const ctaBtn = screen.getByRole('button', { name: 'Ver minha análise ATS grátis' });
      expect(ctaBtn).not.toBeDisabled();
    });

    const ctaBtn = screen.getByRole('button', { name: 'Ver minha análise ATS grátis' });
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
