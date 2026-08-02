import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CanvasFlow from './CanvasFlow';
import { trackEvent } from '@/lib/analytics';
import { persistInputPayload } from './canvasRecovery';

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
      if (key === 'canvas.pageTitle') return 'Descubra o Score ATS do seu currículo';
      if (key === 'canvas.pageSubtitle') return 'Envie seu currículo e a vaga desejada.';
      if (key === 'canvas.step1MainTitle') return 'Comece enviando seu currículo atual';
      if (key === 'canvas.step1Support') return 'Mesmo que esteja desatualizado ou precise de melhorias, tudo bem. Ele será a base da nova versão.';
      if (key === 'canvas.step1Title') return 'Seu currículo';
      if (key === 'canvas.step1Auxiliary') return 'PDF ou DOCX, até 5 MB.';
      if (key === 'canvas.step2MainTitle') return 'Agora, adicione a vaga desejada';
      if (key === 'canvas.step2Support') return 'Cole a descrição completa da oportunidade para comparar os requisitos com seu currículo.';
      if (key === 'canvas.step2Title') return 'Descrição da vaga';
      if (key === 'canvas.step2CtaAuxiliary') return 'Análise e prévia gratuitas. Você só paga se decidir baixar os arquivos.';
      if (key === 'canvas.stepCv') return '1 Currículo';
      if (key === 'canvas.stepCvDone') return '1 Currículo concluído';
      if (key === 'canvas.stepJob') return '2 Vaga';
      if (key === 'canvas.stepAnalysis') return '3 Resultado';
      if (key === 'canvas.emailLabel') return 'Para onde enviamos sua análise?';
      if (key === 'canvas.emailExplanation') return 'Usamos seu e-mail para recuperar e enviar sua análise. Nenhuma conta será criada.';
      if (key === 'canvas.backToResume') return 'Voltar e trocar currículo';
      if (key === 'canvas.language') return 'Idioma';
      if (key === 'canvas.resumeLanguage') return 'Idioma do currículo';
      if (key === 'canvas.template') return 'Modelo';
      if (key === 'canvas.customizeSettings') return 'Personalizar modelo e idioma';
      if (key === 'canvas.personas.estagio.title') return 'Seu currículo pronto para o estágio';
      if (key === 'canvas.personas.estagio.subtitle') {
        return 'Envie seu currículo atual. Mesmo que precise de melhorias, ele será a base da versão adaptada para oportunidades de estágio.';
      }
      if (key === 'canvas.detectedLanguage') return `Idioma detectado: ${params?.language}.`;
      if (key === 'canvas.changeLanguage') return 'Alterar';
      if (key === 'canvas.errorJobTooShort') {
        return `Adicione pelo menos ${params?.min} caracteres da descrição da vaga. Faltam ${params?.remaining} caracteres.`;
      }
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
    localStorage.clear();
    getSearchParamMock.mockReturnValue(null);
  });

  it('renders initial state in step 1 (resume)', async () => {
    render(<CanvasFlow />);

    await waitFor(() => {
      expect(screen.getByText('Comece enviando seu currículo atual')).toBeInTheDocument();
    });
    expect(screen.queryByText('Descubra o Score ATS do seu currículo')).not.toBeInTheDocument();
    expect(screen.queryByText('Envie seu currículo e a vaga desejada.')).not.toBeInTheDocument();
    expect(screen.queryByText('Seu currículo')).not.toBeInTheDocument();
    expect(screen.queryByText('Personalizar modelo e idioma')).not.toBeInTheDocument();
    expect(screen.queryByText('Modelo')).not.toBeInTheDocument();
    expect(screen.queryByText('Idioma do currículo')).not.toBeInTheDocument();
    expect(screen.queryByText(/Idioma detectado/)).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('uses persona title and subtitle when ?para= is valid', async () => {
    getSearchParamMock.mockImplementation((key: string) => (key === 'para' ? 'estagio' : null));

    render(<CanvasFlow />);

    await waitFor(() => {
      expect(screen.getByText('Seu currículo pronto para o estágio')).toBeInTheDocument();
    });
    expect(screen.getByText('Envie seu currículo atual. Mesmo que precise de melhorias, ele será a base da versão adaptada para oportunidades de estágio.')).toBeInTheDocument();
    expect(screen.queryByText('Comece enviando seu currículo atual')).not.toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith('canvas_viewed', expect.objectContaining({ persona: 'estagio' }));
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('falls back to generic step 1 copy when ?para= is invalid', async () => {
    getSearchParamMock.mockImplementation((key: string) => (key === 'para' ? 'invalida' : null));

    render(<CanvasFlow />);

    await waitFor(() => {
      expect(screen.getByText('Comece enviando seu currículo atual')).toBeInTheDocument();
    });
    expect(screen.queryByText('Descubra o Score ATS do seu currículo')).not.toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith('canvas_viewed', expect.not.objectContaining({ persona: expect.any(String) }));
  });

  it('advances to step 2 after a valid file upload', async () => {
    render(<CanvasFlow />);

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(
      () => {
        expect(screen.getByText('Agora, adicione a vaga desejada')).toBeInTheDocument();
      },
      { timeout: 1500 }
    );

    expect(trackEvent).toHaveBeenCalledWith('cv_file_uploaded', expect.objectContaining({ fileExtension: 'pdf' }));
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_completed', expect.objectContaining({ step: 'resume' }));
    expect(screen.queryByText('Idioma do currículo')).not.toBeInTheDocument();
    expect(screen.getByText('Idioma detectado: Português.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alterar' })).toBeInTheDocument();
  });

  it('shows continue button when text resume is entered and transitions to step 2 on click', async () => {
    render(<CanvasFlow />);

    const textBtns = screen.getAllByRole('button', { name: 'form.text' });
    fireEvent.click(textBtns[0]);

    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, { target: { value: 'João da Silva - Desenvolvedor Web' } });

    const continueBtn = screen.getByRole('button', { name: 'Continuar' });
    expect(continueBtn).not.toBeDisabled();

    fireEvent.click(continueBtn);

    // Should transition to Step 2
    await waitFor(() => {
      expect(screen.getByText('Agora, adicione a vaga desejada')).toBeInTheDocument();
    });
  });

  it('does not render a duplicated continue button in text resume mode', async () => {
    render(<CanvasFlow />);

    const resumeSection = document.getElementById('secao-curriculo');
    expect(resumeSection).not.toBeNull();
    fireEvent.click(within(resumeSection as HTMLElement).getByRole('button', { name: 'form.text' }));

    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, { target: { value: 'João da Silva - Desenvolvedor Web' } });

    expect(screen.getByRole('button', { name: 'Continuar' })).toBeInTheDocument();
  });

  it('returns to step 1 and preserves resume, job, email, language, and template data', async () => {
    render(<CanvasFlow />);

    const resumeSection = document.getElementById('secao-curriculo');
    expect(resumeSection).not.toBeNull();
    fireEvent.click(within(resumeSection as HTMLElement).getByRole('button', { name: 'form.text' }));

    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, { target: { value: 'João da Silva - Desenvolvedor Web' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    const jobInput = await screen.findByPlaceholderText('form.jobPlaceholder');
    fireEvent.change(jobInput, {
      target: {
        value: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind.',
      },
    });
    const emailInput = screen.getByPlaceholderText('canvas.emailPlaceholder');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

    fireEvent.click(screen.getByRole('button', { name: 'Voltar e trocar currículo' }));

    await waitFor(() => {
      expect(screen.getByText('Comece enviando seu currículo atual')).toBeInTheDocument();
    });
    expect(screen.getByPlaceholderText('form.pasteResume')).toHaveValue('João da Silva - Desenvolvedor Web');

    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    await waitFor(() => {
      const restoredJobInput = screen.getByPlaceholderText('form.jobPlaceholder') as HTMLTextAreaElement;
      expect(restoredJobInput.value).toContain('Vaga de Desenvolvedor Frontend');
      expect(screen.getByPlaceholderText('canvas.emailPlaceholder')).toHaveValue('test@example.com');
    });
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_back_clicked', expect.objectContaining({ step: 'job' }));
  });

  it('shows the minimum job description validation and does not generate', async () => {
    render(<CanvasFlow />);

    const resumeSection = document.getElementById('secao-curriculo');
    expect(resumeSection).not.toBeNull();
    fireEvent.click(within(resumeSection as HTMLElement).getByRole('button', { name: 'form.text' }));
    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, {
      target: { value: 'João da Silva - Desenvolvedor Web' },
    });
    await waitFor(() => {
      expect(cvInput).toHaveValue('João da Silva - Desenvolvedor Web');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    const jobInput = await screen.findByPlaceholderText('form.jobPlaceholder');
    fireEvent.change(jobInput, {
      target: { value: 'Vaga curta' },
    });
    const emailInput = screen.getByPlaceholderText('canvas.emailPlaceholder');
    fireEvent.change(emailInput, {
      target: { value: 'test@example.com' },
    });
    await waitFor(() => {
      expect(jobInput).toHaveValue('Vaga curta');
      expect(emailInput).toHaveValue('test@example.com');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Analisar meu currículo para esta vaga' }));

    await waitFor(() => {
      expect(screen.getAllByText(/Adicione pelo menos 50 caracteres/).length).toBeGreaterThanOrEqual(1);
    });
    expect(pushMock).not.toHaveBeenCalledWith('/canvas/resultado');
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

    const continueBtn = screen.getByRole('button', { name: 'Continuar' });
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
      expect(persistInputPayload).toHaveBeenCalledWith(expect.objectContaining({
        email: 'test@example.com',
        rawText: 'João da Silva - Desenvolvedor Web',
        selectedTemplate: 'harvard',
        targetLanguage: 'pt',
      }));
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

    const continueBtn = screen.getByRole('button', { name: 'Continuar' });
    fireEvent.click(continueBtn);
    fireEvent.click(screen.getByRole('button', { name: 'Voltar e trocar currículo' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    const stepCompletedCalls = (trackEvent as ReturnType<typeof vi.fn>).mock.calls.filter(
      (call) => call[0] === 'canvas_step_completed' && call[1]?.step === 'resume'
    );
    expect(stepCompletedCalls).toHaveLength(1);
  });

  it('auto-detects English from the job description and preserves manual language selection', async () => {
    render(<CanvasFlow />);

    fireEvent.click(screen.getAllByRole('button', { name: 'form.text' })[0]);
    const cvInput = await screen.findByPlaceholderText('form.pasteResume');
    fireEvent.change(cvInput, { target: { value: 'João da Silva - Desenvolvedor Web' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    const jobInput = await screen.findByPlaceholderText('form.jobPlaceholder');
    fireEvent.change(jobInput, {
      target: {
        value: 'Requirements and responsibilities include experience with React, TypeScript, testing, communication skills, and product collaboration.',
      },
    });

    await waitFor(() => {
      expect(screen.getByText('Idioma detectado: English.')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Alterar' }));
    fireEvent.click(await screen.findByRole('button', { name: /Español/ }));

    await waitFor(() => {
      expect(screen.getByText('Idioma detectado: Español.')).toBeInTheDocument();
    });

    fireEvent.change(jobInput, {
      target: {
        value: 'Requirements and responsibilities include experience with React, TypeScript, testing, communication skills, product collaboration, and analytics.',
      },
    });

    expect(screen.getByText('Idioma detectado: Español.')).toBeInTheDocument();
  });

  it('does not keep the public preview blur or lock overlay code', () => {
    const candidates = [
      join(process.cwd(), 'src/components/curriculos/ResumePreviewCanvas.tsx'),
      join(process.cwd(), 'apps/front/src/components/curriculos/ResumePreviewCanvas.tsx'),
    ];
    const sourcePath = candidates.find((candidate) => existsSync(candidate));
    expect(sourcePath).toBeDefined();
    const source = readFileSync(sourcePath as string, 'utf8');

    const blockedFragments = [
      ['blur', '[3.5px]'].join('-'),
      ['Currículo Otimizado', 'com Sucesso'].join(' '),
      ['Desbloquear', 'e Baixar'].join(' '),
      ['backdrop', 'blur-[3px]'].join('-'),
    ];

    blockedFragments.forEach((fragment) => {
      expect(source).not.toContain(fragment);
    });
  });
});
