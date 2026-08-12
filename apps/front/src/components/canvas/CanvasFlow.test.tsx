import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type React from 'react';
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
      if (key === 'canvas.stepResumeMethodTitle') return 'Como você quer enviar seu currículo atual?';
      if (key === 'canvas.stepResumeMethodSubtitle') return 'Escolha a melhor opção para começar.';
      if (key === 'canvas.step1MainTitle') return 'Comece enviando seu currículo atual';
      if (key === 'canvas.step1Support') return 'Mesmo que esteja desatualizado ou precise de melhorias, tudo bem. Ele será a base da nova versão.';
      if (key === 'canvas.stepJobMethodTitle') return 'Como você deseja adicionar a descrição da vaga?';
      if (key === 'canvas.stepJobMethodSubtitle') return 'Selecione a forma mais conveniente.';
      if (key === 'canvas.step2MainTitle') return 'Agora, adicione a vaga desejada';
      if (key === 'canvas.stepJobInputSubtitle') return 'Cole a descrição completa para comparar os requisitos.';
      if (key === 'canvas.stepLanguageTitle') return 'Em qual idioma deve ficar seu currículo?';
      if (key === 'canvas.stepTemplateTitle') return 'Escolha o modelo visual';
      if (key === 'canvas.stepLanguageSubtitle') return 'Escolha o idioma final da versão otimizada.';
      if (key === 'canvas.stepTemplateSubtitle') return 'Selecione o layout que melhor representa você.';
      if (key === 'canvas.stepGenerationModeTitle') return 'Com qual profundidade a IA deve reescrever seu currículo?';
      if (key === 'canvas.stepEmailTitle') return 'Revise seus dados de geração';
      if (key === 'canvas.stepEmailSubtitle') return 'Informe onde enviaremos sua análise e escolha a profundidade da otimização.';
      if (key === 'form.noJobYet') return 'Ainda não tenho uma vaga';
      if (key === 'canvas.stepReviewTitle') return 'Revise suas escolhas';
      if (key === 'canvas.stepReviewSubtitle') return 'Confira os dados antes de iniciar a análise.';
      if (key === 'canvas.review.edit') return 'Editar';
      if (key === 'canvas.review.languageLabel') return 'Idioma';
      if (key === 'canvas.review.templateLabel') return 'Modelo';
      if (key === 'canvas.review.resumeLabel') return 'Currículo';
      if (key === 'canvas.review.jobLabel') return 'Vaga';
      if (key === 'canvas.review.emailLabel') return 'E-mail';
      if (key === 'canvas.review.generationLabel') return 'Modo de geração';
      if (key === 'canvas.review.pastedText') return 'Texto colado';
      if (key === 'canvas.review.notProvided') return 'Não informado';
      if (key === 'canvas.review.jobReady') return 'A descrição da vaga será usada para adaptar seu currículo.';
      if (key === 'canvas.review.languages.pt') return 'Português';
      if (key === 'canvas.review.languages.en') return 'English';
      if (key === 'canvas.review.languages.es') return 'Español';
      if (key === 'canvas.review.jobModes.text') return 'Texto colado';
      if (key === 'canvas.review.jobModes.ocr') return 'Imagem com OCR';
      if (key === 'canvas.review.jobModes.example') return 'Vaga de exemplo';
      if (key === 'canvas.review.generationModes.fast') return 'Expressa';
      if (key === 'canvas.review.generationModes.deep') return 'Profunda';
      if (key === 'canvas.step2Cta') return 'Analisar meu currículo';
      if (key === 'canvas.preOfferTitle') return 'Escolha como continuar';
      if (key === 'canvas.preOfferSubtitle') return 'Você pode ver o resultado gratuitamente antes de decidir.';
      if (key === 'canvas.preOfferComplete') return 'Currículo completo';
      if (key === 'canvas.preOfferCompleteItems') return 'PDF, DOCX e relatório completo';
      if (key === 'canvas.preOfferPdf') return 'PDF otimizado';
      if (key === 'canvas.preOfferPdfItems') return 'Sem DOCX e sem relatório completo';
      if (key === 'canvas.preOfferFree') return 'Continuar gratuitamente';
      if (key === 'canvas.preOfferFreeItems') return 'Ver preview e score antes de decidir';
      if (key === 'canvas.preOfferBack') return 'Voltar para a revisão';
      if (key === 'canvas.preOffer.btnComplete') return 'Garantir Currículo Completo';
      if (key === 'canvas.preOffer.btnPdf') return 'Garantir PDF Otimizado';
      if (key === 'canvas.preOffer.btnFree') return 'Continuar Gratuitamente';
      if (key === 'canvas.continue') return 'Continuar';
      if (key === 'canvas.emailLabel') return 'Seu e-mail';
      if (key === 'canvas.emailPlaceholder') return 'seu@email.com';
      if (key === 'canvas.emailExplanation') return 'Usado apenas para enviar e recuperar sua análise. Nenhuma conta será criada.';
      if (key === 'canvas.back') return 'Voltar';
      if (key === 'canvas.personas.estagio.title') return 'Seu currículo pronto para o estágio';
      if (key === 'canvas.personas.estagio.subtitle') {
        return 'Envie seu currículo atual. Mesmo que precise de melhorias, ele será a base da versão adaptada para oportunidades de estágio.';
      }
      if (key === 'canvas.detectedLanguage') return `Currículo em ${params?.language} ·`;
      if (key === 'canvas.changeLanguage') return 'Alterar idioma';
      if (key === 'canvas.continueConsent') return 'Ao continuar, você concorda com a nossa';
      if (key === 'canvas.privacyLink') return 'política de privacidade';
      if (key === 'form.methodFileTitle') return 'Enviar arquivo PDF / Word';
      if (key === 'form.methodTextTitle') return 'Colar texto do currículo';
      if (key === 'form.jobMethodTextTitle') return 'Colar descrição da vaga';
      if (key === 'form.jobMethodOcrTitle') return 'Enviar print da vaga (OCR)';
      if (key === 'form.jobMethodExampleTitle') return 'Usar uma vaga de exemplo';
      if (key === 'form.dragOrClick') return 'Arraste ou clique para enviar';
      if (key === 'form.fileFormat') return 'PDF, DOCX, PNG ou JPG, até 5 MB';
      if (key === 'form.ready') return 'Pronto';
      if (key === 'form.addJobPrint') return 'Adicionar print da vaga';
      if (key === 'form.viewExamples') return 'Ver exemplos';
      if (key === 'form.useExampleJob') return 'Ou use uma vaga de exemplo';
      if (key === 'form.jobPlaceholder') return 'Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.';
      if (key === 'form.generationDeepTitle') return 'Otimização Profunda (Completa)';
      if (key === 'form.generationFastTitle') return 'Otimização Expressa (Básica)';
      if (key === 'canvas.errorJobRemaining') return `Adicione mais ${params?.remaining} caracteres para continuar.`;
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
  readInputPayload: vi.fn().mockReturnValue(null),
  CANVAS_STATE_KEY: 'test_key',
}));

async function advanceToResumeStep() {
  fireEvent.click(await screen.findByText('Sim, vou enviar'));
  await screen.findByText('Arraste ou clique para enviar');
}

async function chooseFileResumeMethod() {
  await advanceToResumeStep();
  await screen.findByText('Arraste ou clique para enviar');
}

async function uploadResumeFile(name = 'resume.pdf') {
  await chooseFileResumeMethod();

  const input = document.querySelector('input[type="file"]') as HTMLInputElement | null;
  expect(input).not.toBeNull();

  const file = new File(['resume'], name, { type: 'application/pdf' });
  fireEvent.change(input as HTMLInputElement, { target: { files: [file] } });

  await screen.findByText(name);
  await waitFor(() => {
    const btn = screen.getByRole('button', { name: 'Continuar' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
  });
  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

  await waitFor(
    () => {
      expect(screen.getByText('Que trabalho você quer conseguir?')).toBeInTheDocument();
    },
    { timeout: 1500 },
  );
  fireEvent.click(screen.getByText('Eletricista'));
  await screen.findByText('Agora, adicione a vaga desejada');
}

async function moveToJobInput() {
  await uploadResumeFile();

  await screen.findByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.');
}

function getActivitiesInput(): HTMLTextAreaElement {
  const textarea = screen.getAllByRole('textbox').find((element) => element.tagName === 'TEXTAREA');
  expect(textarea).toBeDefined();
  return textarea as HTMLTextAreaElement;
}

async function moveToEmailDelivery() {
  await moveToJobInput();

  const jobInput = screen.getByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.');
  fireEvent.change(jobInput, {
    target: {
      value: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind.',
    },
  });

  fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
  await screen.findByText('Qual é sua situação hoje?');
  fireEvent.click(screen.getByText('Estou sem trabalho'));
  await screen.findByText('Que tipo de experiência você já teve nesse trabalho?');
  fireEvent.click(screen.getByText('Por conta própria'));
  await screen.findByText('Escolha o modelo visual');
  fireEvent.click(screen.getByText('Harvard'));
  await screen.findByText('Em qual idioma deve ficar seu currículo?');
  fireEvent.click(screen.getByText('Português'));
  await screen.findByText('Revise seus dados de geração');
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
      randomUUID: vi.fn().mockReturnValue('12345678-1234-4123-8123-123456789012'),
      subtle: {
        digest: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4]).buffer),
      },
    });
    vi.stubGlobal('open', vi.fn().mockReturnValue({
      close: vi.fn(),
      location: { replace: vi.fn() },
      opener: {},
    }));
    localStorage.clear();
    getSearchParamMock.mockReturnValue(null);
  });

  it('renders the app-style method selection as the first step', async () => {
    render(<CanvasFlow />);

    expect(await screen.findByText('Você já tem um currículo?')).toBeInTheDocument();
    expect(screen.queryByText('Tenho um currículo antigo')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Sim, vou enviar'));
    expect(await screen.findByText('Comece enviando seu currículo atual')).toBeInTheDocument();
    expect(screen.queryByText('Frentista')).not.toBeInTheDocument();
    expect(screen.queryByText('Cuidador(a)')).not.toBeInTheDocument();
    expect(screen.queryByText('Descubra o Score ATS do seu currículo')).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('keeps extended professions searchable and tracks the selection source', async () => {
    render(<CanvasFlow />);

    fireEvent.click(await screen.findByText('Sim, vou enviar'));
    await screen.findByText('Comece enviando seu currículo atual');
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(['resume'], 'resume.pdf', { type: 'application/pdf' })] } });
    await screen.findByText('resume.pdf');
    await waitFor(() => {
      const btn = screen.getByRole('button', { name: 'Continuar' }) as HTMLButtonElement;
      expect(btn.disabled).toBe(false);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await screen.findByText('Que trabalho você quer conseguir?');
    const search = screen.getByPlaceholderText('Buscar profissão');
    fireEvent.change(search, { target: { value: 'FRENtista' } });

    expect(await screen.findByText('Frentista')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Frentista'));

    expect(trackEvent).toHaveBeenCalledWith('canvas_profession_selected', {
      profession: 'Frentista',
      professionFamily: 'comercio_atendimento',
      selectionSource: 'search',
    });
  });

  it('uses persona copy on the resume input when ?para= is valid', async () => {
    getSearchParamMock.mockImplementation((key: string) => (key === 'para' ? 'estagio' : null));

    render(<CanvasFlow />);

    await advanceToResumeStep();

    expect(screen.getByText('Seu currículo pronto para o estágio')).toBeInTheDocument();
    expect(screen.getByText('Envie seu currículo atual. Mesmo que precise de melhorias, ele será a base da versão adaptada para oportunidades de estágio.')).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith('canvas_viewed', expect.objectContaining({ persona: 'estagio' }));
  });

  it('advances through resume upload into the job method step', async () => {
    render(<CanvasFlow />);

    await uploadResumeFile();

    expect(screen.getByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.')).toBeInTheDocument();
    expect(screen.getByText('Ver exemplos')).toBeInTheDocument();
    expect(trackEvent).toHaveBeenCalledWith('cv_file_uploaded', expect.objectContaining({ fileExtension: 'pdf' }));
    expect(trackEvent).toHaveBeenCalledWith('canvas_step_completed', expect.objectContaining({ step: 'resume' }));
  });

  it('keeps the from-scratch form visible after choosing that there is no resume', async () => {
    render(<CanvasFlow />);

    fireEvent.click(await screen.findByText('Não tenho currículo'));

    expect(await screen.findByText('Seus dados básicos')).toBeInTheDocument();
    expect(screen.queryByText('Você encontrou alguma vaga?')).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Nome completo'), { target: { value: 'Maria Silva' } });
    fireEvent.change(getActivitiesInput(), { target: { value: 'Instalações e manutenção elétrica.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    expect(await screen.findByText('Que trabalho você quer conseguir?')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Eletricista'));
    expect(await screen.findByText('Agora, adicione a vaga desejada')).toBeInTheDocument();
    expect(screen.getByText('Ainda não tenho uma vaga')).toBeInTheDocument();
  });

  it('generates from the from-scratch flow without requiring an uploaded resume', async () => {
    render(<CanvasFlow />);

    fireEvent.click(await screen.findByText('Não tenho currículo'));

    fireEvent.change(screen.getByPlaceholderText('Nome completo'), { target: { value: 'Maria Silva' } });
    fireEvent.change(getActivitiesInput(), { target: { value: 'Instalações e manutenção elétrica.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

    await screen.findByText('Que trabalho você quer conseguir?');
    fireEvent.click(screen.getByText('Eletricista'));
    await screen.findByText('Ainda não tenho uma vaga');
    fireEvent.click(screen.getByText('Ainda não tenho uma vaga'));
    await screen.findByText('Qual é sua situação hoje?');
    fireEvent.click(screen.getByText('Estou sem trabalho'));
    await screen.findByText('Que tipo de experiência você já teve nesse trabalho?');
    fireEvent.click(screen.getByText('Por conta própria'));

    await screen.findByText('Escolha o modelo visual');
    fireEvent.click(screen.getByText('Harvard'));
    await screen.findByText('Em qual idioma deve ficar seu currículo?');
    fireEvent.click(screen.getByText('Português'));
    await screen.findByText('Revise seus dados de geração');

    fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Analisar meu currículo' }));
    await screen.findByText('Escolha como continuar');
    fireEvent.click(screen.getByTestId('offer-card-free'));
    fireEvent.click(screen.getByTestId('offer-submit-btn'));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/canvas/resultado');
    });
    expect(screen.queryByText('Envie seu currículo (arquivo ou texto) para continuar.')).not.toBeInTheDocument();
  });

  it('keeps restored data but restarts the wizard at the first step', async () => {
    vi.mocked(loadCanvasFormDraft).mockReturnValue({
      email: '',
      sourceMode: 'file',
      jobDescription: 'Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind. Vaga de Desenvolvedor Frontend React TypeScript com experiência em NextJS e Tailwind.',
      selectedTemplate: 'harvard',
      selectedLanguage: 'pt',
      rawText: '',
      extractionStatus: 'completed',
      extractionId: 'extraction-1',
      extractionToken: 'token-1',
      savedAt: Date.now(),
    });
    vi.mocked(loadDraftFile).mockResolvedValue(new File(['resume'], 'resume.pdf', { type: 'application/pdf' }));

    render(<CanvasFlow />);

    fireEvent.click(await screen.findByText('Sim, vou enviar'));
    expect(await screen.findByText('resume.pdf')).toBeInTheDocument();
    await waitFor(() => {
      const btn = screen.getByRole('button', { name: 'Continuar' }) as HTMLButtonElement;
      expect(btn.disabled).toBe(false);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    await screen.findByText('Que trabalho você quer conseguir?');
    fireEvent.click(screen.getByText('Eletricista'));
    await screen.findByText('Agora, adicione a vaga desejada');
  });

  it('shows job description validation before advancing', async () => {
    render(<CanvasFlow />);

    await moveToJobInput();

    const jobInput = screen.getByPlaceholderText('Cole aqui a descrição completa da vaga, incluindo responsabilidades e requisitos.');
    fireEvent.change(jobInput, {
      target: { value: 'Vaga curta' },
    });

    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDisabled();
    expect(pushMock).not.toHaveBeenCalledWith('/canvas/resultado');
  });

  it('triggers generation after the full app-style sequence is valid', async () => {
    render(<CanvasFlow />);

    await moveToEmailDelivery();

    const emailInput = screen.getByPlaceholderText('seu@email.com');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

    fireEvent.click(screen.getByRole('button', { name: 'Analisar meu currículo' }));
    await screen.findByText('Escolha como continuar');
    fireEvent.click(screen.getByTestId('offer-card-free'));
    fireEvent.click(screen.getByTestId('offer-submit-btn'));

    await waitFor(() => {
      expect(trackEvent).toHaveBeenCalledWith(
        'cv_optimization_started_form',
        expect.objectContaining({
          locale: 'pt',
          resume_mode: 'file',
          job_mode: 'text',
        }),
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

  it('creates checkout for COMPLETE without finalizing in the browser', async () => {
    vi.mocked(api.post).mockImplementation(async (url: string) => {
      if (url === '/resumes/public/extractions') {
        return { data: { extractionId: 'extraction-1', extractionToken: 'extraction-token', status: 'processing' } };
      }
      if (url === '/resumes/public/drafts') {
        return { data: { draftId: 'draft-paid', publicEditToken: 'draft-token', status: 'DRAFT' } };
      }
      if (url === '/billing/public-checkout') {
        return { data: { initPoint: '/pedido/order-paid', orderId: 'order-paid', preferenceId: 'preference-paid' } };
      }
      throw new Error(`Unexpected POST ${url}`);
    });
    render(<CanvasFlow />);
    await moveToEmailDelivery();
    fireEvent.change(screen.getByPlaceholderText('seu@email.com'), { target: { value: 'paid@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Analisar meu currículo' }));
    await screen.findByText('Escolha como continuar');
    fireEvent.click(screen.getByTestId('offer-submit-btn'));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith(
        '/billing/public-checkout',
        expect.objectContaining({
          resumeId: 'draft-paid',
          offerCode: 'COMPLETE',
          billingRegion: expect.stringMatching(/^(BR|US)$/),
        }),
      );
    });
    expect(api.post).not.toHaveBeenCalledWith(
      '/resumes/public/draft-paid/finalize',
      expect.anything(),
      expect.anything(),
    );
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
