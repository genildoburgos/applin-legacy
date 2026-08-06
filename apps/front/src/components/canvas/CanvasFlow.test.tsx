import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CanvasFlow from './CanvasFlow';
import { trackEvent } from '@/lib/analytics';
import { loadCanvasFormDraft, loadDraftFile, persistInputPayload } from './canvasRecovery';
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
  usePathname: () => '/canvas',
}));

vi.mock('react-i18next', () => ({
  initReactI18next: {
    type: '3rdParty',
    init: vi.fn(),
  },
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
      if (key === 'canvas.step2Support') return '';
      if (key === 'canvas.step2Title') return 'Descrição da vaga';
      if (key === 'canvas.step2Cta') return 'Analisar meu currículo';
      if (key === 'canvas.step2CtaAuxiliary') return 'Prévia e análise grátis. Pague apenas para baixar.';
      if (key === 'canvas.continueToJob') return 'Continuar para vaga';
      if (key === 'canvas.stepCv') return '1 Currículo';
      if (key === 'canvas.stepCvDone') return '1 Currículo';
      if (key === 'canvas.stepJob') return '2 Vaga';
      if (key === 'canvas.stepAnalysis') return '3 Resultado';
      if (key === 'canvas.emailLabel') return 'Seu e-mail';
      if (key === 'canvas.emailExplanation') return 'Usado apenas para enviar e recuperar sua análise. Nenhuma conta será criada.';
      if (key === 'canvas.backToResume') return 'Voltar ao currículo';
      if (key === 'canvas.language') return 'Idioma';
      if (key === 'canvas.resumeLanguage') return 'Idioma do currículo';
      if (key === 'canvas.template') return 'Modelo';
      if (key === 'canvas.customizeSettings') return 'Personalizar modelo e idioma';
      if (key === 'canvas.personas.estagio.title') return 'Seu currículo pronto para o estágio';
      if (key === 'canvas.personas.estagio.subtitle') {
        return 'Envie seu currículo atual. Mesmo que precise de melhorias, ele será a base da versão adaptada para oportunidades de estágio.';
      }
      if (key === 'canvas.detectedLanguage') return `Currículo em ${params?.language} ·`;
      if (key === 'canvas.changeLanguage') return 'Alterar idioma';
      if (key === 'canvas.continueConsent') return 'Ao continuar, você concorda com a nossa';
      if (key === 'form.file') return 'Arquivo';
      if (key === 'form.text') return 'Colar texto';
      if (key === 'form.jobPrint') return 'Enviar print';
      if (key === 'form.useExample') return 'Usar vaga de exemplo';
      if (key === 'form.addJobPrint') return 'Adicionar print da vaga';
      if (key === 'form.jobPlaceholder') return 'Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.';
      if (key === 'canvas.privacyLink') return 'política de privacidade';
      if (key === 'canvas.errorJobRemaining') return `Adicione mais ${params?.remaining} caracteres para continuar.`;
      if (key === 'canvas.errorJobTooShort') {
        return `Adicione pelo menos ${params?.min} caracteres da descrição da vaga. Faltam ${params?.remaining} caracteres.`;
      }
      return key;
    },
    i18n: {
      language: 'pt',
      getFixedT: () => (key: string, params?: Record<string, unknown>) => {
        if (params?.defaultValue) return params.defaultValue;
        return key;
      },
    },
  }),
  Trans: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: {
    post: vi.fn().mockResolvedValue({
      data: {
        extractionId: 'extraction-1',
        extractionToken: 'token-1',
        status: 'processing',
      },
    }),
    get: vi.fn().mockResolvedValue({ data: { status: 'completed' } }),
  },
}));

vi.mock('@/services/ocr.service', () => ({
  ocrService: {
    extractText: vi.fn().mockResolvedValue(
      'Curriculo com experiencia em React, TypeScript e Next.js. '.repeat(4),
    ),
  },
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

async function uploadResumeFile(name = 'resume.pdf') {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  const file = new File(['resume'], name, { type: 'application/pdf' });
  fireEvent.change(input, { target: { files: [file] } });

  await waitFor(
    () => {
      expect(screen.getByText('Agora, adicione a vaga desejada')).toBeInTheDocument();
    },
    { timeout: 1500 }
  );
}

describe('CanvasFlow Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(loadCanvasFormDraft).mockReturnValue(null);
    vi.mocked(loadDraftFile).mockResolvedValue(null);
    vi.mocked(api.post).mockResolvedValue({
      data: {
        extractionId: 'extraction-1',
        extractionToken: 'token-1',
        status: 'processing',
      },
    });
    vi.mocked(api.get).mockResolvedValue({ data: { status: 'completed' } });
    vi.stubGlobal('crypto', {
      subtle: {
        digest: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4]).buffer),
      },
    });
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

    await uploadResumeFile();
    expect(screen.queryByText('Cole a descrição completa da oportunidade para comparar os requisitos com seu currículo.')).not.toBeInTheDocument();
    expect(screen.queryByText('Descrição da vaga')).not.toBeInTheDocument();

    expect(trackEvent).toHaveBeenCalledWith('cv_file_uploaded', expect.objectContaining({ fileExtension: 'pdf' }));
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_completed', expect.objectContaining({ step: 'resume' }));
    expect(screen.queryByText('Idioma do currículo')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alterar idioma' })).toBeInTheDocument();
    expect(screen.getByText('Português')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Colar texto' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Enviar print' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Usar vaga de exemplo' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Adicionar print da vaga' })).toBeInTheDocument();
  });

  it('shows only the upload area on the first-run resume step', async () => {
    render(<CanvasFlow />);

    expect(screen.queryByRole('button', { name: 'Arquivo' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Colar texto' })).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('form.pasteResume')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continuar' })).not.toBeInTheDocument();
  });

  it('does not render a continue button before a resume is available', async () => {
    render(<CanvasFlow />);

    expect(screen.queryByRole('button', { name: 'Continuar para vaga' })).not.toBeInTheDocument();
  });

  it('shows a clear continuation button when a saved resume is restored', async () => {
    vi.mocked(loadCanvasFormDraft).mockReturnValue({
      email: '',
      sourceMode: 'file',
      jobDescription: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind.',
      selectedTemplate: 'harvard',
      selectedLanguage: 'pt',
      rawText: '',
      savedAt: Date.now(),
    });
    vi.mocked(loadDraftFile).mockResolvedValue(new File(['resume'], 'resume.pdf', { type: 'application/pdf' }));

    render(<CanvasFlow />);

    expect(await screen.findByText('resume.pdf')).toBeInTheDocument();
    const continueButton = screen.getByRole('button', { name: 'Continuar para vaga' });
    expect(continueButton).toBeInTheDocument();

    fireEvent.click(continueButton);

    await waitFor(() => {
      expect(screen.getByText('Agora, adicione a vaga desejada')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Analisar meu currículo' })).toBeInTheDocument();
  });

  it('returns to step 1 and preserves resume, job, email, language, and template data', async () => {
    render(<CanvasFlow />);

    await uploadResumeFile();

    const jobInput = await screen.findByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.');
    fireEvent.change(jobInput, {
      target: {
        value: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind.',
      },
    });
    const emailInput = screen.getByPlaceholderText('canvas.emailPlaceholder');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

    fireEvent.click(screen.getByRole('button', { name: '1 Currículo' }));

    await waitFor(() => {
      expect(screen.getByText('Comece enviando seu currículo atual')).toBeInTheDocument();
    });
    expect(screen.getByText('resume.pdf')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '2 Vaga' }));

    await waitFor(() => {
      const restoredJobInput = screen.getByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.') as HTMLTextAreaElement;
      expect(restoredJobInput.value).toContain('Vaga de Desenvolvedor Frontend');
      expect(screen.getByPlaceholderText('canvas.emailPlaceholder')).toHaveValue('test@example.com');
    });
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_back_clicked', expect.objectContaining({ step: 'job' }));
  });

  it('shows the minimum job description validation and does not generate', async () => {
    render(<CanvasFlow />);

    await uploadResumeFile();

    const jobInput = await screen.findByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.');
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
    expect(screen.queryByText(/Adicione mais 40 caracteres para continuar./)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Analisar meu currículo' }));

    await waitFor(() => {
      expect(screen.getAllByText(/Adicione mais 40 caracteres para continuar./).length).toBeGreaterThanOrEqual(1);
    });
    await waitFor(
      () => {
        expect(screen.queryByText(/Adicione mais 40 caracteres para continuar./)).not.toBeInTheDocument();
      },
      { timeout: 4500 }
    );
    expect(pushMock).not.toHaveBeenCalledWith('/canvas/resultado');
  });

  it('enables generate CTA in step 2 when all fields are valid and triggers generation', async () => {
    render(<CanvasFlow />);

    await uploadResumeFile();

    // Step 2: Add job and email
    const jobInput = await screen.findByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.');
    fireEvent.change(jobInput, {
      target: { value: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind.' },
    });

    const emailInput = screen.getByPlaceholderText('canvas.emailPlaceholder');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

    await waitFor(() => {
      const ctaBtn = screen.getByRole('button', { name: 'Analisar meu currículo' });
      expect(ctaBtn).not.toBeDisabled();
    });

    expect(screen.queryByText('Prévia e análise grátis. Pague apenas para baixar.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Voltar ao currículo' })).not.toBeInTheDocument();
    expect(screen.getByText(/Ao continuar, você concorda com a nossa/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'política de privacidade' })).toBeInTheDocument();
    const ctaBtn = screen.getByRole('button', { name: 'Analisar meu currículo' });
    fireEvent.click(ctaBtn);

    await waitFor(() => {
      expect(trackEvent).toHaveBeenCalledWith(
        'cv_optimization_started_form',
        expect.objectContaining({
          locale: 'pt',
          resume_mode: 'file',
        })
      );
      expect(persistInputPayload).toHaveBeenCalledWith(expect.objectContaining({
        email: 'test@example.com',
        fileName: 'resume.pdf',
        selectedTemplate: 'harvard',
        targetLanguage: 'pt',
      }));
      expect(pushMock).toHaveBeenCalledWith('/canvas/resultado');
    });
  });

  it('emits completion analytics events once per transition', async () => {
    render(<CanvasFlow />);

    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['resume'], 'resume.pdf', { type: 'application/pdf' });
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(trackEvent).toHaveBeenCalledWith(
        'canvas_resume_completed',
        expect.objectContaining({ resume_mode: 'file' })
      );
    });

    const initialCallCount = (trackEvent as ReturnType<typeof vi.fn>).mock.calls.filter(
      (call) => call[0] === 'canvas_resume_completed'
    ).length;

    fireEvent.change(input, { target: { files: [file] } });

    const newCallCount = (trackEvent as ReturnType<typeof vi.fn>).mock.calls.filter(
      (call) => call[0] === 'canvas_resume_completed'
    ).length;

    expect(newCallCount).toBe(initialCallCount);

    await waitFor(() => {
      expect(screen.getByText('Agora, adicione a vaga desejada')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: '1 Currículo' }));
    fireEvent.click(screen.getByRole('button', { name: '2 Vaga' }));

    const stepCompletedCalls = (trackEvent as ReturnType<typeof vi.fn>).mock.calls.filter(
      (call) => call[0] === 'canvas_step_completed' && call[1]?.step === 'resume'
    );
    expect(stepCompletedCalls).toHaveLength(1);
  });

  it('auto-detects English from the job description and preserves manual language selection', async () => {
    render(<CanvasFlow />);

    await uploadResumeFile();

    const jobInput = await screen.findByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.');
    fireEvent.change(jobInput, {
      target: {
        value: 'Requirements and responsibilities include experience with React, TypeScript, testing, communication skills, and product collaboration.',
      },
    });

    await waitFor(() => {
      expect(screen.getByText('English')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Alterar idioma' }));
    fireEvent.click(await screen.findByRole('button', { name: /Español/ }));

    await waitFor(() => {
      expect(screen.getByText('Español')).toBeInTheDocument();
    });

    fireEvent.change(jobInput, {
      target: {
        value: 'Requirements and responsibilities include experience with React, TypeScript, testing, communication skills, product collaboration, and analytics.',
      },
    });

    expect(screen.getByText('Español')).toBeInTheDocument();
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
