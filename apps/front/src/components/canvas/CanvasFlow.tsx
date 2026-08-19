'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Clock, Loader2, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import { fileToBase64 } from './fileEncoding';
import { clearDraftFile, loadCanvasFormDraft, loadDraftFile, persistInputPayload, saveCanvasFormDraft, saveDraftFile } from './canvasRecovery';
import CanvasProfileQuestions from './CanvasProfileQuestions';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { useCanvasWizard } from '@/features/canvas/wizard/useCanvasWizard';
import { ResumeUploadStep } from '@/features/canvas/onboarding/ResumeUploadStep';
import { CanvasPreGenerationOffer } from '@/features/canvas/wizard/CanvasPreGenerationOffer';
import { useCheckoutTracker } from '@/hooks/useCheckoutTracker';
import { useBillingRegion } from '@/hooks/useBillingRegion';
import { preparePublicDraft } from '@/features/canvas/generation/resume-generation.service';
import { normalizeCanvas3Step } from '@/features/canvas/domain';
import type { Canvas3Step, CanvasExtractionResult, CanvasExperienceType, CanvasSituation } from '@/features/canvas/domain';
import { isValidPersona } from '@/hooks/useCanvasPersona';
import type { InputPayload } from './resultTypes';
import { ocrService } from '@/services/ocr.service';
import type { BillingOfferCode } from '@/lib/billing';
import { playCanvasClickSound } from '@/features/canvas/interaction/canvas-feedback';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
const ALLOWED_MIME_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ExtractionStatus = 'idle' | 'processing' | 'completed' | 'failed';
type ExtractionResponse = { extractionId?: string; extractionToken?: string; status: 'processing' | 'failed' };
type ExtractionResultResponse = { status: 'processing' | 'completed' | 'failed' | 'expired'; atsResumeData?: Record<string, unknown>; extractedCvData?: Record<string, unknown>; extractionConfidence?: number; insights?: string[]; alerts?: string[]; personalizedMessage?: string };

const EXIT_TESTIMONIALS = [
  {
    name: 'Gabriel Silva',
    role: 'Desenvolvedor de Software',
    text: 'Para meu primeiro estágio, eu não sabia o que destacar. A Applin organizou cursos, projetos e atividades acadêmicas em um currículo mais claro e profissional.',
    image: '/testimonials/prova-applin/gabriel-silva-desenvolvedor-de-software.jpeg',
  },
  {
    name: 'Dimas Casemiro',
    role: 'Desenvolvedor Backend',
    text: 'Usei a Applin para adaptar meu currículo. O texto ficou mais alinhado com as responsabilidades da vaga e eu apliquei com mais segurança.',
    image: '/testimonials/prova-applin/dimas-casemiro-desenvolvedor-backedn.jpeg',
  },
  {
    name: 'Vitor Silvestre',
    role: 'Estagiário de Engenharia de Dados',
    text: 'Adaptei para uma vaga de dados júnior e percebi que ignorava termos importantes. A Applin mostrou o que priorizar no resumo e nas experiências.',
    image: '/testimonials/prova-applin/vitor-silvestre-estagiagio-engenharia-de-dados.jpeg',
  },
  {
    name: 'Paula Andreza',
    role: 'Engenheira de Alimentos',
    text: 'Eu estava em transição de carreira e a Applin me ajudou a conectar minha trajetória com a vaga e a enviar versões direcionadas.',
    image: '/testimonials/prova-applin/Paula-Andreza-Engenheira-de-Alimentos.jpeg',
  },
];

function stringValue(value: unknown): string { return typeof value === 'string' ? value : ''; }
function recordValue(value: unknown): Record<string, unknown> { return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}; }
function normalizeExtractionResult(value: ExtractionResultResponse): CanvasExtractionResult {
  const raw = recordValue(value.extractedCvData);
  const personalInfo = recordValue(raw.personalInfo);
  const experiences = Array.isArray(raw.experience) ? raw.experience.map((entry) => { const item = recordValue(entry); return { role: stringValue(item.role), company: stringValue(item.company), period: [stringValue(item.startDate), stringValue(item.endDate)].filter(Boolean).join(' - '), description: stringValue(item.description) }; }) : [];
  const education = Array.isArray(raw.education) ? raw.education.map((entry) => { const item = recordValue(entry); return { course: [stringValue(item.degree), stringValue(item.field)].filter(Boolean).join(' · '), institution: stringValue(item.institution), period: [stringValue(item.startDate), stringValue(item.endDate)].filter(Boolean).join(' - ') }; }) : [];
  const insights = value.insights ?? (recordValue(raw.insights).profileSummary ? [stringValue(recordValue(raw.insights).profileSummary)] : []);
  const rawAlerts = recordValue(raw.insights).alerts;
  const alerts = value.alerts ?? (Array.isArray(rawAlerts) ? rawAlerts.map((entry) => stringValue(recordValue(entry).message)).filter(Boolean) : []);
  return { atsResumeData: value.atsResumeData, extractedCvData: { fullName: stringValue(personalInfo.name), city: stringValue(personalInfo.city), phone: stringValue(personalInfo.phone), linkedin: stringValue(personalInfo.linkedIn), experiences, education, skills: Array.isArray(raw.skills) ? raw.skills.filter((entry): entry is string => typeof entry === 'string') : [] }, extractionConfidence: value.extractionConfidence ?? (typeof raw.extractionConfidence === 'number' ? raw.extractionConfidence : 0), insights, alerts, personalizedMessage: value.personalizedMessage ?? stringValue(recordValue(raw.insights).personalizedMessage) };
}

function titleForStep(step: Canvas3Step): { title: string; subtitle?: string } {
  switch (step) {
    case 'email': return { title: 'Para qual e-mail devemos enviar?', subtitle: 'Informe seu melhor e-mail para receber sua análise e seus materiais.' };
    case 'situation': return { title: 'Qual é a sua situação hoje?' };
    case 'experience': return { title: 'Que tipo de experiência profissional você já teve?', subtitle: 'Experiências formais e informais também contam.' };
    case 'profession': return { title: 'Que trabalho você quer conseguir?', subtitle: 'Escolha uma profissão ou digite o trabalho que procura.' };
    case 'job': return { title: 'Agora, adicione a vaga desejada', subtitle: 'Cole a descrição completa da vaga, incluindo responsabilidades e requisitos.' };
    case 'resume': return { title: 'Comece enviando seu currículo atual', subtitle: 'Mesmo que esteja desatualizado ou precise de melhorias, tudo bem. Ele será a base da nova versão.' };
    default: return { title: '' };
  }
}

export default function CanvasFlow() {
  const router = useRouter();
  const billingRegion = useBillingRegion();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [profession, setProfession] = useState('');
  const [situation, setSituation] = useState<CanvasSituation | null>(null);
  const [experienceType, setExperienceType] = useState<CanvasExperienceType | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState(false);
  const [extractionId, setExtractionId] = useState<string>();
  const [extractionToken, setExtractionToken] = useState<string>();
  const [extractionStatus, setExtractionStatus] = useState<ExtractionStatus>('idle');
  const [extractionResult, setExtractionResult] = useState<CanvasExtractionResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [publicEditToken, setPublicEditToken] = useState<string | null>(null);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const extractionAbortRef = useRef<AbortController | null>(null);
  const pendingOcrRef = useRef<Promise<string> | null>(null);

  const getAnalyticsParams = useCallback((stepName: string | 'result') => {
    const queryPersona = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('para') || undefined : undefined;
    const persona = queryPersona && isValidPersona(queryPersona) ? queryPersona : undefined;
    return { step: stepName, locale: 'pt', ...(persona ? { persona } : {}) };
  }, []);
  const wizard = useCanvasWizard({ mounted, getAnalyticsParams, initialStep: 'email' });
  const step = wizard.step as Canvas3Step;
  const checkoutTracker = useCheckoutTracker({ email: email || null, resumeId: null, publicEditToken, language: 'pt', origin: 'canvas' });
  const emailValid = EMAIL_PATTERN.test(email.trim());

  const setWizardStep = wizard.setStep;
  useEffect(() => {
    let cancelled = false;
    const restore = async () => {
      const draft = loadCanvasFormDraft();
      if (draft) {
        if (draft.email) setEmail(draft.email);
        if (draft.profession) setProfession(draft.profession);
        if (draft.situation) setSituation(draft.situation);
        if (draft.experienceType) setExperienceType(draft.experienceType);
        setJobDescription(draft.jobDescription ?? '');
        // A processing job belongs to the previous analysis journey. Do not
        // resume its polling when this version of Canvas is loaded.
        if (draft.extractionStatus !== 'processing') {
          setExtractionId(draft.extractionId);
          setExtractionToken(draft.extractionToken);
          if (draft.extractionStatus === 'completed' || draft.extractionStatus === 'failed') setExtractionStatus(draft.extractionStatus);
        }
        if (draft.extractionResult) setExtractionResult(draft.extractionResult);
        if (draft.publicEditToken) setPublicEditToken(draft.publicEditToken);
        const restoredFile = await loadDraftFile();
        if (restoredFile) setFile(restoredFile);

        const firstIncompleteStep: Canvas3Step = !draft.email
          ? 'email'
          : !draft.situation
            ? 'situation'
            : !draft.experienceType
              ? 'experience'
              : !draft.profession
                ? 'profession'
                : !draft.canvasStep || draft.canvasStep === 'welcome'
                  ? 'job'
                  : 'resume';
        const normalizedStep = normalizeCanvas3Step(typeof draft.canvasStep === 'string' ? draft.canvasStep : undefined);
        const oldAnalysisStep = draft.canvasStep === 'submitted' || draft.canvasStep === 'analysis_processing' || draft.canvasStep === 'analysis_report' || draft.canvasStep === 'data_review';
        const restoredStep = draft.canvasStep === 'welcome'
          ? firstIncompleteStep
          : normalizedStep === 'plans' || normalizedStep === 'checkout_tracking'
          ? normalizedStep
          : oldAnalysisStep
            ? (restoredFile ? 'resume' : firstIncompleteStep)
            : normalizedStep ?? firstIncompleteStep;
        setWizardStep(restoredStep);
      }
      if (!cancelled) setMounted(true);
    };
    void restore();
    return () => { cancelled = true; extractionAbortRef.current?.abort(); };
  }, [setWizardStep]);

  useEffect(() => {
    if (!mounted) return;
    saveCanvasFormDraft({
      email, profession, situation: situation ?? undefined, experienceType: experienceType ?? undefined,
      jobDescription, selectedTemplate: 'harvard', selectedLanguage: 'pt', sourceMode: file ? 'file' : null,
      rawText, extractionId, extractionToken, extractionStatus, extractionResult: extractionResult ?? undefined,
      publicEditToken: publicEditToken ?? undefined, pendingOrderId: checkoutTracker.pendingOrderId ?? undefined,
      canvasStep: step,
    });
  }, [mounted, email, profession, situation, experienceType, jobDescription, file, rawText, extractionId, extractionToken, extractionStatus, extractionResult, publicEditToken, checkoutTracker.pendingOrderId, step]);

  useEffect(() => {
    if (checkoutTracker.status !== 'completed') return;
    localStorage.removeItem('applin-canvas3-draft');
    void clearDraftFile();
  }, [checkoutTracker.status]);

  const fetchExtractionResult = useCallback(async (id: string, token: string) => {
    try {
      const { data } = await api.get<ExtractionResultResponse>(`/resumes/public/extractions/${id}`, { headers: { 'x-resume-extraction-token': token } });
      if (data.status === 'completed' && data.extractedCvData) {
        const normalized = normalizeExtractionResult(data);
        setExtractionResult(normalized);
        return normalized;
      }
    } catch { /* the processing screen owns recovery */ }
    return null;
  }, []);

  const startPreExtraction = useCallback(async (inputFile: File | null, inputRawText: string) => {
    extractionAbortRef.current?.abort();
    const controller = new AbortController();
    extractionAbortRef.current = controller;
    setExtractionStatus('processing');
    try {
      const formData = new FormData();
      if (inputFile && !inputFile.type.startsWith('image/')) formData.append('file', inputFile);
      if (inputRawText.trim()) formData.append('rawText', inputRawText.trim());
      formData.append('targetLanguage', 'pt');
      formData.append('sourceLanguage', 'pt');
      const { data } = await api.post<ExtractionResponse>('/resumes/public/extractions', formData, { signal: controller.signal });
      if (!data.extractionId || !data.extractionToken || data.status !== 'processing') throw new Error('extraction_failed');
      setExtractionId(data.extractionId); setExtractionToken(data.extractionToken);
    } catch {
      if (!controller.signal.aborted) setExtractionStatus('failed');
    }
  }, []);

  useEffect(() => {
    if (!mounted || !extractionId || !extractionToken || extractionStatus !== 'processing') return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      try {
        const { data } = await api.get<{ status: 'processing' | 'completed' | 'failed' | 'expired' }>(`/resumes/public/extractions/${extractionId}/status`, { headers: { 'x-resume-extraction-token': extractionToken } });
        if (cancelled) return;
        if (data.status === 'completed') {
          const result = await fetchExtractionResult(extractionId, extractionToken);
          if (result) setExtractionStatus('completed'); else setExtractionStatus('failed');
        } else if (data.status === 'failed' || data.status === 'expired') setExtractionStatus('failed');
        else timer = setTimeout(poll, 2000);
      } catch { if (!cancelled) setExtractionStatus('failed'); }
    };
    void poll();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [mounted, extractionId, extractionToken, extractionStatus, fetchExtractionResult]);

  const handleOpenExitView = useCallback(() => {
    setActiveTestimonialIndex((previous) => (previous + 1) % EXIT_TESTIMONIALS.length);
    setExitModalOpen(true);
  }, []);

  const handleFileChange = useCallback((nextFile: File | null) => {
    setFileError(null);
    if (!nextFile) return;
    const extension = nextFile.name.slice(nextFile.name.lastIndexOf('.')).toLowerCase();
    if (nextFile.size > MAX_FILE_SIZE) { setFile(null); setFileError('Esse arquivo é maior que o permitido.'); return; }
    if (!ALLOWED_EXTENSIONS.includes(extension) || !ALLOWED_MIME_TYPES.includes(nextFile.type)) { setFile(null); setFileError('Esse arquivo não pôde ser lido.'); return; }
    setFile(nextFile);
    setExtractionId(undefined);
    setExtractionToken(undefined);
    setExtractionStatus('idle');
    setExtractionResult(null);
    setRawText('');
    if (nextFile.type.startsWith('image/')) {
      const pendingOcr = ocrService.extractText(nextFile, 'pt');
      pendingOcrRef.current = pendingOcr;
      void pendingOcr.then((text) => {
        setRawText(text);
      }).catch(() => setFileError('Esse arquivo não pôde ser lido.'));
    } else pendingOcrRef.current = null;
  }, []);

  const isValidStep = useMemo(() => {
    if (step === 'email') return emailValid;
    if (step === 'situation') return Boolean(situation);
    if (step === 'experience') return Boolean(experienceType);
    if (step === 'profession') return Boolean(profession.trim());
    if (step === 'job') return Boolean(jobDescription.trim());
    if (step === 'resume') return Boolean(file);
    return true;
  }, [step, emailValid, situation, experienceType, profession, jobDescription, file]);

  const handleContinue = useCallback(async () => {
    if (step === 'email' && !emailValid) { setEmailError(true); return; }
    if (step === 'resume') {
      if (!file) return;
      await saveDraftFile(file);
      if (extractionStatus === 'idle' || extractionStatus === 'failed') {
        if (extractionStatus === 'failed') {
          setExtractionId(undefined);
          setExtractionToken(undefined);
          setExtractionResult(null);
        }
        if (file.type.startsWith('image/')) {
          try {
            const text = (await (pendingOcrRef.current ?? ocrService.extractText(file, 'pt'))).trim();
            setRawText(text);
            void startPreExtraction(null, text);
          } catch {
            setFileError('Esse arquivo não pôde ser lido.');
          }
        } else {
          void startPreExtraction(file, '');
        }
        return;
      }
      wizard.setStep('plans');
      return;
    }
    if (!isValidStep) return;
    setEmailError(false);
    wizard.goNext();
  }, [step, emailValid, file, extractionStatus, isValidStep, wizard, startPreExtraction]);

  const handleSkipJob = useCallback(() => { setJobDescription(''); wizard.setStep('resume'); }, [wizard]);

  const buildPayload = useCallback(async (): Promise<InputPayload> => {
    if (!file) throw new Error('resume_required');
    const fileBase64 = await fileToBase64(file);
    return { email, profession, situation: situation ?? undefined, experienceType: experienceType ?? undefined, rawText, fileBase64, fileName: file.name, fileMimeType: file.type, jobDescription, selectedTemplate: 'harvard', targetLanguage: 'pt', extractionId, extractionToken, savedAt: Date.now() };
  }, [file, email, profession, situation, experienceType, rawText, jobDescription, extractionId, extractionToken]);

  const buildCheckout = useCallback(async (offerCode: BillingOfferCode) => {
    if (!emailValid || !file) return;
    const payload = await buildPayload();
    persistInputPayload(payload);
    const draft = await preparePublicDraft(payload, new AbortController().signal);
    if (!draft.draftId || !draft.publicEditToken) throw new Error('checkout');
    setPublicEditToken(draft.publicEditToken);
    await checkoutTracker.startCheckoutFlow(offerCode, { email, resumeId: draft.draftId, publicEditToken: draft.publicEditToken }, offerCode === 'PDF_ONLY' ? 'CURRICULUM_PRO' : offerCode === 'PRO_INTERVIEW' ? 'INTERVIEW_KIT' : 'APPLICATION_KIT');
  }, [emailValid, file, buildPayload, email, checkoutTracker]);

  const handleOfferSelection = useCallback((offerCode: 'FREE' | Extract<BillingOfferCode, 'PDF_ONLY' | 'COMPLETE'>) => {
    if (isGenerating || checkoutTracker.status !== 'idle') return;
    setIsGenerating(true);
    if (offerCode === 'FREE') {
      void buildPayload().then((payload) => {
        persistInputPayload(payload);
        router.push('/canvas/resultado');
      }).catch(() => undefined).finally(() => setIsGenerating(false));
      return;
    }
    wizard.setStep('checkout_tracking');
    void buildCheckout(offerCode).catch(() => {
      checkoutTracker.resetTracker();
      wizard.setStep('plans');
    }).finally(() => setIsGenerating(false));
  }, [isGenerating, checkoutTracker, buildPayload, router, wizard, buildCheckout]);

  const handleInteraction = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest('button, a, input, textarea, label, [role="button"]')) playCanvasClickSound();
  };

  const showProgress = wizard.isProgressBarVisible || exitModalOpen;
  const heading = titleForStep(step);
  const showGlobalFooter = !['plans', 'checkout_tracking'].includes(step) && !exitModalOpen;
  const ctaDisabled = !mounted || !isValidStep || Boolean(fileError);
  const activeTestimonial = EXIT_TESTIMONIALS[activeTestimonialIndex];
  const checkoutStatusContent = <div className="mx-auto mt-8 flex max-w-md flex-col items-center justify-center space-y-6 rounded-2xl border border-border/40 bg-zinc-50 p-6 text-center shadow-lg dark:bg-zinc-900/50 sm:p-10">
    {checkoutTracker.status === 'creating' && <><div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-amber-500/10"><Loader2 className="h-7 w-7 animate-spin text-amber-500" /></div><div className="space-y-2"><h3 className="text-lg font-bold">Otimizando currículo...</h3><p className="text-xs leading-relaxed text-muted-foreground">Estamos preparando a versão otimizada com inteligência artificial e abrindo o ambiente de pagamento.</p></div></>}
    {(checkoutTracker.status === 'waiting' || checkoutTracker.status === 'popup_blocked') && <><div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10"><Clock className="h-7 w-7 animate-pulse text-amber-500" /></div><div className="space-y-2"><h3 className="text-lg font-bold">{checkoutTracker.status === 'popup_blocked' ? 'Janela de pagamento bloqueada' : 'Aguardando confirmação do pagamento...'}</h3><p className="text-xs leading-relaxed text-muted-foreground">{checkoutTracker.status === 'popup_blocked' ? 'Seu navegador impediu a abertura automática da janela de pagamento. Clique abaixo para abrir de forma segura.' : 'Finalize o pagamento na janela do Mercado Pago. Esta tela será atualizada automaticamente.'}</p></div><div className="w-full pt-2"><Button type="button" onClick={checkoutTracker.reopenCheckout} variant="brand" className="h-12 w-full rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg shadow-brand/20">{checkoutTracker.status === 'popup_blocked' ? 'Abrir tela de pagamento' : 'Abrir pagamento novamente'}</Button></div><div className="flex items-center justify-center gap-2 pt-1 text-[10px] text-muted-foreground/80"><Loader2 className="h-3.5 w-3.5 animate-spin" />Verificando status em tempo real...</div></>}
    {checkoutTracker.status === 'processing' && <><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-500/10"><Loader2 className="h-7 w-7 animate-spin text-emerald-500" /></div><div className="space-y-2"><h3 className="text-lg font-bold">Pagamento confirmado!</h3><p className="text-xs leading-relaxed text-muted-foreground">Estamos gerando seus arquivos PDF/DOCX e o relatório de compatibilidade ATS. Você será redirecionado em instantes...</p></div></>}
    {(checkoutTracker.status === 'error' || checkoutTracker.status === 'expired') && <><div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10"><AlertCircle className="h-7 w-7 text-red-500" /></div><div className="space-y-2"><h3 className="text-lg font-bold">{checkoutTracker.status === 'expired' ? 'Sessão Expirada' : 'Ocorreu um erro'}</h3><p className="text-xs leading-relaxed text-muted-foreground">{checkoutTracker.status === 'expired' ? 'O tempo limite de 30 minutos da preferência de pagamento expirou. Por favor, tente novamente.' : 'Não conseguimos processar o pagamento ou verificar seu status. Tente novamente.'}</p></div><div className="w-full pt-2"><Button type="button" onClick={() => { checkoutTracker.resetTracker(); wizard.setStep('plans'); }} variant="outline" className="h-11 w-full rounded-xl border-border/80 text-xs font-semibold">Selecionar outra oferta</Button></div></>}
  </div>;

  return <div className="contents" onClickCapture={handleInteraction}>
    <header className="fixed left-0 right-0 top-0 z-50 h-16 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => wizard.setStep('email')} className="group flex shrink-0 items-center gap-2" aria-label="Início do formulário"><Logo variant="applin" locale="pt" className="h-9 w-[118px] text-foreground transition-opacity group-hover:opacity-90 md:hidden" /><Logo variant="curriculos" locale="pt" className="hidden h-10 w-[132px] text-foreground transition-opacity group-hover:opacity-90 md:block" /></button>
        {showProgress && <div className="mx-2 min-w-0 flex-1 sm:mx-4"><div className="h-3 w-full overflow-hidden rounded-full border border-zinc-200/10 bg-zinc-200 dark:bg-zinc-800"><div className="h-full rounded-full bg-gradient-to-r from-orange-500 via-brand to-yellow-400 transition-all duration-300" style={{ width: `${exitModalOpen ? 100 : wizard.progressBarStep / 6 * 100}%` }} /></div><span className="sr-only">Etapa {exitModalOpen ? 6 : wizard.progressBarStep} de 6</span></div>}
        {!showProgress && <div className="flex-1" />}
        <button type="button" onClick={exitModalOpen ? () => setExitModalOpen(false) : handleOpenExitView} className="min-h-[44px] min-w-[44px] text-muted-foreground transition hover:text-foreground" aria-label="Fechar"><X className="mx-auto h-6 w-6" /></button>
      </div>
    </header>

    <main className={cn('relative mx-auto mt-16 min-h-screen w-full px-4 pb-32 pt-5 sm:px-6', exitModalOpen ? 'max-w-7xl' : 'max-w-2xl')}>
      {showProgress && <button type="button" onClick={exitModalOpen ? () => setExitModalOpen(false) : wizard.goBack} className="mb-4 min-h-[44px] rounded-xl border border-border/60 bg-surface/40 px-3 text-xs font-bold text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60">← Voltar</button>}
      {exitModalOpen ? <div className="mx-auto max-w-3xl animate-in fade-in duration-300"><div className="mb-4 space-y-1.5"><h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">Tem certeza que deseja sair?</h1><p className="text-xs font-medium leading-relaxed text-muted-foreground sm:text-sm">Não perca a chance de ver a prévia gratuita otimizada do seu currículo.</p></div><div className="space-y-6"><div className="space-y-4 rounded-2xl border border-border/60 bg-surface/30 p-5"><p className="text-xs italic leading-relaxed text-muted-foreground/90 sm:text-sm">&ldquo;{activeTestimonial.text}&rdquo;</p><div className="flex items-center justify-between gap-3 pt-1"><div className="flex items-center gap-2.5"><img src={activeTestimonial.image} alt={activeTestimonial.name} className="h-9 w-9 rounded-full object-cover ring-1 ring-border/50" /><div><h4 className="text-xs font-bold leading-none text-foreground">{activeTestimonial.name}</h4><p className="mt-1 text-[10px] text-muted-foreground">{activeTestimonial.role}</p></div></div><div className="flex shrink-0 gap-0.5" aria-label="5 estrelas"><span className="sr-only">5 estrelas</span>{[0, 1, 2, 3, 4].map((star) => <span key={star} className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-emerald-500"><svg viewBox="0 0 24 24" className="h-2.5 w-2.5 fill-white" aria-hidden="true"><path d="m12 2.8 2.84 5.75 6.35.92-4.6 2.99 1.09 6.32L12 17.28l-5.68 2.99 1.09-6.32-4.6-4.48 6.35-.92L12 2.8Z" /></svg></span>)}</div></div></div><div className="pt-2"><Button type="button" onClick={() => router.push('/')} variant="outline" className="min-h-[3.2rem] w-full rounded-xl border-border/80 bg-zinc-150 text-xs font-bold uppercase tracking-[0.05em] text-muted-foreground transition-colors hover:bg-zinc-200/80 hover:text-foreground sm:text-sm">Sair do formulário</Button></div></div></div> : step === 'plans' ? <CanvasPreGenerationOffer billingRegion={billingRegion} language="pt" disabled={isGenerating || checkoutTracker.status !== 'idle'} onSelect={handleOfferSelection} /> : step === 'checkout_tracking' ? checkoutStatusContent : <>
        <div className="mb-5 space-y-1.5"><h1 className="text-xl font-bold tracking-tight text-foreground">{heading.title}</h1>{heading.subtitle && <p className="text-sm leading-relaxed text-muted-foreground">{heading.subtitle}</p>}</div>
        {step === 'email' && <div className="space-y-3"><Label htmlFor="canvas-email" className="text-sm font-bold">Seu e-mail</Label><Input id="canvas-email" type="email" value={email} placeholder="seu@email.com" onChange={(event) => { setEmail(event.target.value); setEmailError(false); }} className={cn('h-12 rounded-xl', emailError && 'border-destructive')} />{emailError && <p role="alert" className="text-sm font-semibold text-destructive">Confira o formato do e-mail.</p>}<p className="text-xs leading-relaxed text-muted-foreground">Usado apenas para enviar e recuperar sua análise. Nenhuma conta será criada.</p></div>}
        {(step === 'situation' || step === 'experience' || step === 'profession') && <CanvasProfileQuestions step={step} profession={profession} situation={situation} experienceType={experienceType} onProfessionChange={setProfession} onSituationChange={setSituation} onExperienceChange={setExperienceType} />}
        {step === 'job' && <GuidedHeroForm jobDescription={jobDescription} rawText={rawText} sourceMode="rawText" fileName={null} onJobDescriptionChange={setJobDescription} onRawTextChange={setRawText} onFileChange={() => undefined} onSkipJob={handleSkipJob} visibleStep="job" />}
        {step === 'job' && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Informar a vaga ajuda a adaptar melhor seu currículo aos requisitos. Cole a descrição da vaga ou copie o texto do LinkedIn, Gupy, Indeed ou outro site.</p>}
        {step === 'resume' && <ResumeUploadStep file={file} error={fileError} onFileChange={handleFileChange} />}
      </>}
    </main>

    {showGlobalFooter && <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border/40 bg-background/85 px-4 py-4 shadow-[0_-12px_30px_-5px_rgba(217,154,0,0.06)] backdrop-blur-md"><div className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.24),transparent_68%)] blur-xl" /><div className="pointer-events-none absolute left-0 right-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-brand/70 to-transparent" /><div className="mx-auto w-full max-w-xs"><Button type="button" variant="brand" disabled={ctaDisabled} onClick={handleContinue} className="min-h-[3.2rem] w-full rounded-xl px-4 py-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-zinc-900 shadow-lg shadow-brand/20">{checkoutTracker.status === 'creating' ? <Loader2 className="mx-auto h-5 w-5 animate-spin" aria-label="Preparando pagamento" /> : step === 'resume' ? extractionStatus === 'idle' || extractionStatus === 'failed' ? 'Enviar currículo' : 'Continuar para os planos' : 'Continuar'}</Button></div></div>}
    {fileError && step !== 'resume' && <div className="fixed bottom-24 left-4 right-4 z-50 mx-auto max-w-md rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-center text-sm font-semibold text-destructive"><AlertCircle className="mr-2 inline h-4 w-4" aria-hidden="true" />{fileError}</div>}
  </div>;
}
