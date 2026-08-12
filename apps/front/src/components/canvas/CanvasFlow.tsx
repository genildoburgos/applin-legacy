'use client';

import { useState, useEffect, useRef, Suspense, useCallback, useMemo, type MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { useTranslation } from 'react-i18next';
import { useCanvasPersona, isValidPersona } from '@/hooks/useCanvasPersona';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Loader2, Sparkles, X, Clock } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { api } from '@/lib/api';
import { useToastStore } from '@/store/toastStore';
import { LanguagePickerModal } from '@/components/curriculos/LanguagePickerModal';
import { cn } from '@/lib/utils';
import { MIN_JOB_DESCRIPTION_LENGTH } from '@/lib/jobDescription';
import { InputPayload } from './resultTypes';
import { fileToBase64 } from './fileEncoding';
import { persistInputPayload, CANVAS_STATE_KEY, saveCanvasFormDraft, loadCanvasFormDraft, saveDraftFile, loadDraftFile, clearDraftFile } from './canvasRecovery';
import { MOCK_JOBS } from '@/lib/mockJobs';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';
import { ocrService } from '@/services/ocr.service';
import { getProfessionFamily, STEPS_ORDER, type CanvasStep } from '@/features/canvas/domain';
import { useCanvasWizard } from '@/features/canvas/wizard/useCanvasWizard';
import { playCanvasClickSound } from '@/features/canvas/interaction/canvas-feedback';
import CanvasProfileQuestions from './CanvasProfileQuestions';
import CanvasFromScratchForm from './CanvasFromScratchForm';
import type { CanvasExperienceType, CanvasFromScratchData, CanvasResumeStatus, CanvasSituation } from '@/features/canvas/domain';
import { CanvasPreGenerationOffer } from '@/features/canvas/wizard/CanvasPreGenerationOffer';
import { preparePublicDraft } from '@/features/canvas/generation/resume-generation.service';
import { billingService } from '@/services/billing.service';
import { useBillingRegion } from '@/hooks/useBillingRegion';
import { getAttributionSnapshot, getLegacyUtmFields } from '@/lib/attribution';
import type { BillingOfferCode } from '@/lib/billing';
import { useCheckoutTracker } from '@/hooks/useCheckoutTracker';

const EMPTY_FROM_SCRATCH_DATA: CanvasFromScratchData = {
  personalData: { fullName: '', city: '', phone: '', linkedin: '' },
  experiences: [{ role: '', organization: '', period: '', activities: '' }],
  education: [],
  skills: [],
};

const CANVAS_STATE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MIN_RESUME_OCR_CHARS = 120;
const RESUME_MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const RESUME_ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg'];
const RESUME_ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
];

type ResumeLoadOrigin = 'fresh' | 'restored' | null;
type ExtractionStatus = 'idle' | 'processing' | 'completed' | 'failed';

interface PublicExtractionResponse {
  extractionId?: string;
  extractionToken?: string;
  status: 'processing' | 'failed';
}

interface PublicExtractionStatusResponse {
  status: 'processing' | 'completed' | 'failed' | 'expired';
}

interface AssistantCanvasContext {
  objective: string;
  refinement: string;
  expiresAt: string;
}

function isAssistantCanvasContext(value: unknown): value is AssistantCanvasContext {
  if (!value || typeof value !== 'object') return false;

  const context = value as Partial<AssistantCanvasContext>;
  return (
    typeof context.expiresAt === 'string' &&
    typeof context.objective === 'string' &&
    typeof context.refinement === 'string'
  );
}

function CanvasStepHeading({ step, isNewResume }: { step: CanvasStep; isNewResume: boolean }) {
  const { title, subtitle } = useCanvasPersona();
  const { t } = useTranslation();

  let stepTitle = '';
  let stepSubtitle: string | null = null;

  switch (step) {
    case 'profession':
      stepTitle = 'Que trabalho você quer conseguir?';
      stepSubtitle = 'Escolha uma profissão ou digite o trabalho que procura.';
      break;
    case 'situation':
      stepTitle = 'Qual é sua situação hoje?';
      break;
    case 'experience':
      stepTitle = 'Que tipo de experiência você já teve nesse trabalho?';
      stepSubtitle = 'Experiências formais e informais também contam.';
      break;
    case 'resume_status':
      stepTitle = 'Você já tem um currículo?';
      break;
    case 'job_status':
      stepTitle = 'Você encontrou alguma vaga?';
      stepSubtitle = 'Se ainda não encontrou, vamos preparar seu currículo para a área escolhida.';
      break;
    case 'resume':
      stepTitle = isNewResume ? 'Vamos criar seu currículo' : title || t('canvas.step1MainTitle', 'Comece enviando seu currículo atual');
      stepSubtitle = isNewResume ? 'Preencha algumas informações e transformaremos sua experiência em um currículo profissional.' : subtitle || t('canvas.step1Support', 'Mesmo que esteja desatualizado ou precise de melhorias, tudo bem. Ele será a base da nova versão.');
      break;
    case 'job':
      stepTitle = t('canvas.step2MainTitle', 'Agora, adicione a vaga desejada');
      stepSubtitle = t('canvas.stepJobInputSubtitle', 'Cole a descrição completa para comparar os requisitos.');
      break;
    case 'language':
      stepTitle = t('canvas.stepLanguageTitle', 'Idioma do Currículo Otimizado');
      stepSubtitle = t('canvas.stepLanguageSubtitle', 'Defina o idioma de destino para a otimização por inteligência artificial.');
      break;
    case 'template':
      stepTitle = t('canvas.stepTemplateTitle', 'Modelo de Design');
      stepSubtitle = t('canvas.stepTemplateSubtitle', 'Selecione o layout visual ideal para o seu currículo.');
      break;
    case 'email_generation':
      stepTitle = t('canvas.stepEmailTitle', 'Onde podemos enviar seu currículo?');
      stepSubtitle = t('canvas.stepEmailSubtitle', 'Use seu melhor e-mail para receber e recuperar seu resultado.');
      break;
  }

  const isQuestionStep = ['profession', 'situation', 'experience', 'resume_status', 'job_status', 'language'].includes(step);
  return (
    <div className={cn("mb-4 space-y-1.5 animate-in fade-in duration-300", isQuestionStep && "text-center")}>
      <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground" suppressHydrationWarning>
        {stepTitle}
      </h1>
      {stepSubtitle && (
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium" suppressHydrationWarning>
          {stepSubtitle}
        </p>
      )}
    </div>
  );
}

function CanvasStepHeadingFallback({ step, isNewResume }: { step: CanvasStep; isNewResume: boolean }) {
  const { t } = useTranslation();
  
  let fallbackTitle = '';
  switch (step) {
    case 'profession':
      fallbackTitle = 'Que trabalho você quer conseguir?';
      break;
    case 'situation':
      fallbackTitle = 'Qual é sua situação hoje?';
      break;
    case 'experience':
      fallbackTitle = 'Que tipo de experiência você já teve nesse trabalho?';
      break;
    case 'resume_status':
      fallbackTitle = 'Você já tem um currículo?';
      break;
    case 'job_status':
      fallbackTitle = 'Você encontrou alguma vaga?';
      break;
    case 'resume':
      fallbackTitle = isNewResume ? 'Vamos criar seu currículo' : t('canvas.step1MainTitle', 'Comece enviando seu currículo atual');
      break;
    case 'job':
      fallbackTitle = t('canvas.step2MainTitle', 'Agora, adicione a vaga desejada');
      break;
    case 'language':
      fallbackTitle = t('canvas.stepLanguageTitle', 'Idioma do Currículo Otimizado');
      break;
    case 'template':
      fallbackTitle = t('canvas.stepTemplateTitle', 'Modelo de Design');
      break;
    case 'email_generation':
      fallbackTitle = t('canvas.stepEmailTitle', 'Onde podemos enviar seu currículo?');
      break;
  }

  const isQuestionStep = ['profession', 'situation', 'experience', 'resume_status', 'job_status', 'language'].includes(step);
  return (
    <div className={cn("mb-4 space-y-1.5 animate-in fade-in duration-300", isQuestionStep && "text-center")}>
      <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground" suppressHydrationWarning>
        {fallbackTitle}
      </h1>
    </div>
  );
}

const EXIT_TESTIMONIALS = [
  {
    name: 'Gabriel Silva',
    role: 'Desenvolvedor de Software',
    text: 'Para meu primeiro estágio, eu não sabia o que destacar. A Applin organizou cursos, projetos e atividades acadêmicas em um currículo mais claro e profissional.',
    image: '/testimonials/prova-applin/gabriel-silva-desenvolvedor-de-software.jpeg'
  },
  {
    name: 'Dimas Casemiro',
    role: 'Desenvolvedor Backend',
    text: 'Usei a Applin para adaptar meu currículo. O texto ficou mais alinhado com as responsabilidades da vaga e eu apliquei com mais segurança.',
    image: '/testimonials/prova-applin/dimas-casemiro-desenvolvedor-backedn.jpeg'
  },
  {
    name: 'Vitor Silvestre',
    role: 'Estagiário de Engenharia de Dados',
    text: 'Adaptei para uma vaga de dados júnior e percebi que ignorava termos importantes. A Applin mostrou o que priorizar no resumo e nas experiências.',
    image: '/testimonials/prova-applin/vitor-silvestre-estagiagio-engenharia-de-dados.jpeg'
  },
  {
    name: 'Paula Andreza',
    role: 'Engenheira de Alimentos',
    text: 'Eu estava em transição de carreira e a Applin me ajudou a conectar minha trajetória com a vaga e a enviar versões direcionadas.',
    image: '/testimonials/prova-applin/Paula-Andreza-Engenheira-de-Alimentos.jpeg'
  }
];

// CanvasReview component removed to reduce friction

export default function CanvasFlow() {
  const router = useRouter();
  const billingRegion = useBillingRegion();
  const { t, i18n } = useTranslation();
  const addToast = useToastStore((state) => state.addToast);
  const uiLocale: RouteUiLanguage = i18n.language.startsWith('en') ? 'en' : i18n.language.startsWith('es') ? 'es' : 'pt';

  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);

  // Form State
  const [email, setEmail] = useState('');

  // Hook de faturamento e polling unificado
  const checkoutTracker = useCheckoutTracker({
    email: email || null,
    resumeId: null,
    publicEditToken: null,
    language: i18n.language,
    origin: 'canvas',
  });

  // Assistant Context Integration
  const [assistantContext, setAssistantContext] = useState<AssistantCanvasContext | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('applin_assistant_context');
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (isAssistantCanvasContext(parsed) && new Date(parsed.expiresAt) > new Date()) {
          setAssistantContext(parsed);
        } else if (
          parsed &&
          typeof parsed === 'object' &&
          'expiresAt' in parsed &&
          typeof parsed.expiresAt === 'string' &&
          new Date(parsed.expiresAt) > new Date()
        ) {
          const context = parsed as Partial<AssistantCanvasContext>;
          setAssistantContext({
            objective: typeof context.objective === 'string' ? context.objective : 'geral',
            refinement: typeof context.refinement === 'string' ? context.refinement : 'geral',
            expiresAt: parsed.expiresAt,
          });
        } else {
          sessionStorage.removeItem('applin_assistant_context');
        }
      }
    } catch {
      sessionStorage.removeItem('applin_assistant_context');
    }
  }, []);
  const [jobDescription, setJobDescription] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [resumeLoadOrigin, setResumeLoadOrigin] = useState<ResumeLoadOrigin>(null);
  const [sourceMode, setSourceMode] = useState<'file' | 'rawText' | null>('file');
  const [jobMode, setJobMode] = useState<'text' | 'example'>('text');
  const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [isLangManual, setIsLangManual] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');
  const [profession, setProfession] = useState('Serviços gerais');
  const [situation, setSituation] = useState<CanvasSituation | null>('working_change');
  const [experienceType, setExperienceType] = useState<CanvasExperienceType | null>('formal');
  const [resumeStatus, setResumeStatus] = useState<CanvasResumeStatus | null>('new');
  const [hasJob, setHasJob] = useState<boolean | null>(true);
  const [fromScratchData, setFromScratchData] = useState<CanvasFromScratchData>(EMPTY_FROM_SCRATCH_DATA);

  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  
  const handleOpenExitView = () => {
    setActiveTestimonialIndex((prev) => (prev + 1) % EXIT_TESTIMONIALS.length);
    setExitModalOpen(true);
  };

  const handleGoToFormStart = () => {
    setExitModalOpen(false);
    setStep('resume_status');
  };
  
  // Encoding/Redirect State
  const [isGenerating, setIsGenerating] = useState(false);
  const offerSelectionRef = useRef(false);
  const [isResumeOcrProcessing, setIsResumeOcrProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractionId, setExtractionId] = useState<string | undefined>();
  const [extractionToken, setExtractionToken] = useState<string | undefined>();
  const [extractionStatus, setExtractionStatus] = useState<ExtractionStatus>('idle');
  const [extractionSourceHash, setExtractionSourceHash] = useState<string | undefined>();
  const [jobLengthValidationAttempted, setJobLengthValidationAttempted] = useState(false);
  const [mounted, setMounted] = useState(false);
  const extractionAbortRef = useRef<AbortController | null>(null);
  const activeExtractionHashRef = useRef<string | undefined>(undefined);
  const jobLengthValidationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const getAnalyticsParams = useCallback((stepName: CanvasStep | 'result') => {
    const queryPersona = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('para') || undefined : undefined;
    const validPersona = queryPersona && isValidPersona(queryPersona) ? queryPersona : undefined;
    const deviceType = typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop';
    return {
      step: stepName,
      locale: uiLocale,
      ...(validPersona ? { persona: validPersona } : {}),
      device_type: deviceType,
    };
  }, [uiLocale]);

  const { step, setStep, goNext, goBack } = useCanvasWizard({
    mounted,
    getAnalyticsParams,
    initialStep: 'resume_status',
  });
  useEffect(() => {
    return () => {
      extractionAbortRef.current?.abort();
      if (jobLengthValidationTimerRef.current !== null) {
        clearTimeout(jobLengthValidationTimerRef.current);
      }
    };
  }, []);

  const toHex = (buffer: ArrayBuffer): string =>
    Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');

  const hashText = useCallback(async (text: string): Promise<string> => {
    const encoded = new TextEncoder().encode(text.trim());
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return toHex(digest);
  }, []);

  const hashFile = useCallback(async (inputFile: File): Promise<string> => {
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      if (typeof inputFile.arrayBuffer === 'function') {
        inputFile.arrayBuffer().then(resolve).catch(reject);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error || new Error('Failed to read file.'));
      reader.readAsArrayBuffer(inputFile);
    });
    const digest = await crypto.subtle.digest('SHA-256', arrayBuffer);
    return toHex(digest);
  }, []);

  const isResumeImage = (inputFile: File): boolean =>
    inputFile.type === 'image/png' || inputFile.type === 'image/jpeg';

  const resetExtractionState = useCallback(() => {
    extractionAbortRef.current?.abort();
    extractionAbortRef.current = null;
    activeExtractionHashRef.current = undefined;
    setExtractionId(undefined);
    setExtractionToken(undefined);
    setExtractionStatus('idle');
    setExtractionSourceHash(undefined);
  }, []);

  const startPreExtraction = useCallback(async (input: {
    file?: File;
    rawText?: string;
    sourceType?: 'png' | 'jpg' | 'jpeg';
    sourceHash: string;
  }) => {
    extractionAbortRef.current?.abort();
    const controller = new AbortController();
    extractionAbortRef.current = controller;
    activeExtractionHashRef.current = input.sourceHash;
    setExtractionId(undefined);
    setExtractionToken(undefined);
    setExtractionStatus('processing');
    setExtractionSourceHash(input.sourceHash);

    try {
      const formData = new FormData();
      if (input.file) formData.append('file', input.file);
      if (input.rawText?.trim()) formData.append('rawText', input.rawText.trim());
      formData.append('targetLanguage', targetLanguage);
      formData.append('sourceLanguage', uiLocale);
      if (input.sourceType) formData.append('sourceType', input.sourceType);

      const { data } = await api.post<PublicExtractionResponse>(
        '/resumes/public/extractions',
        formData,
        { signal: controller.signal },
      );

      if (activeExtractionHashRef.current !== input.sourceHash) return;
      if (data.status !== 'processing' || !data.extractionId || !data.extractionToken) {
        setExtractionStatus('failed');
        return;
      }
      setExtractionId(data.extractionId);
      setExtractionToken(data.extractionToken);
      setExtractionStatus(data.status);
    } catch {
      if (controller.signal.aborted) return;
      if (activeExtractionHashRef.current !== input.sourceHash) return;
      setExtractionStatus('failed');
    }
  }, [targetLanguage, uiLocale]);


  useEffect(() => {
    const initDraft = async () => {
      try {
        const draft = loadCanvasFormDraft();
        if (draft) {
          if (draft.email) setEmail(draft.email);
          if (draft.profession) setProfession(draft.profession);
          if (draft.situation) setSituation(draft.situation);
          if (draft.experienceType) setExperienceType(draft.experienceType);
          if (draft.resumeStatus) setResumeStatus(draft.resumeStatus);
          if (typeof draft.hasJob === 'boolean') setHasJob(draft.hasJob);
          if (draft.fromScratchData) setFromScratchData(draft.fromScratchData);
          if (draft.jobDescription) {
            setJobDescription(draft.jobDescription);
            const isExample = MOCK_JOBS.some(
              (job) =>
                job.description.pt === draft.jobDescription ||
                job.description.en === draft.jobDescription ||
                job.description.es === draft.jobDescription
            );
            if (isExample) {
              setJobMode('example');
            }
          }
          if (draft.selectedTemplate) setSelectedTemplate(draft.selectedTemplate);
          if (draft.selectedLanguage) {
            const lang = draft.selectedLanguage as 'pt' | 'en' | 'es';
            if (['pt', 'en', 'es'].includes(lang)) {
              setTargetLanguage(lang);
            }
          }
          if (draft.selectedLanguageManual !== undefined) {
            setIsLangManual(draft.selectedLanguageManual);
          }
          if (draft.sourceMode) {
            setSourceMode(draft.sourceMode as 'file' | 'rawText' | null);
          }
          if (draft.rawText) {
            setRawText(draft.rawText);
          }
          const restoredExtractionId = draft.extractionId?.trim();
          const restoredExtractionToken = draft.extractionToken?.trim();
          if (restoredExtractionId && restoredExtractionToken) {
            setExtractionId(restoredExtractionId);
            setExtractionToken(restoredExtractionToken);
          } else if (restoredExtractionId || restoredExtractionToken) {
            resetExtractionState();
          }
          if (draft.extractionStatus && restoredExtractionId && restoredExtractionToken) {
            setExtractionStatus(draft.extractionStatus);
          }
          if (draft.extractionSourceHash && restoredExtractionId && restoredExtractionToken) {
            setExtractionSourceHash(draft.extractionSourceHash);
            activeExtractionHashRef.current = draft.extractionSourceHash;
          }

          // Restore file if sourceMode is 'file'
          if (draft.sourceMode === 'file') {
            const savedFile = await loadDraftFile();
            if (savedFile) {
              setFile(savedFile);
              setFileName(savedFile.name);
              setResumeLoadOrigin('restored');
            }
          } else if (draft.rawText) {
            setResumeLoadOrigin('restored');
          }

          // Keep the draft values, but always restart the wizard at its first step.
          setStep('resume_status');
        }
      } catch {
        // Silently ignore recovery load failures
      } finally {
        setMounted(true);
      }
    };
    initDraft();
  }, [resetExtractionState, setStep]);

  // Poll extraction status when it is in 'processing' state
  useEffect(() => {
    if (!mounted || !extractionId || !extractionToken || extractionStatus !== 'processing') {
      return;
    }

    let cancelled = false;
    let timeoutId: any;

    const checkStatus = async () => {
      try {
        const { data } = await api.get<PublicExtractionStatusResponse>(
          `/resumes/public/extractions/${extractionId}/status`,
          {
            headers: {
              'x-resume-extraction-token': extractionToken,
            },
          },
        );
        if (cancelled) return;

        if (data.status === 'completed') {
          setExtractionStatus('completed');
        } else if (data.status === 'failed' || data.status === 'expired') {
          setExtractionStatus('failed');
        } else {
          // Still processing, schedule next poll in 2 seconds
          timeoutId = setTimeout(checkStatus, 2000);
        }
      } catch {
        if (!cancelled) {
          setExtractionStatus('failed');
        }
      }
    };

    // Run first check immediately
    void checkStatus();

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [mounted, extractionId, extractionToken, extractionStatus]);

  // Dynamic language sync based on Job Description or i18n UI language (unless manually overridden by user)
  useEffect(() => {
    if (!mounted || isLangManual) return;

    const text = jobDescription.toLowerCase();
    const isEn = /\b(requirements|responsibilities|experience|skills)\b/i.test(text);
    const isPt = /\b(requisitos|responsabilidades|experiência|conhecimentos)\b/i.test(text);
    const isEs = /\b(requisitos|responsabilidades|experiencia|conocimientos)\b/i.test(text);

    if (isEn && !isPt && !isEs) {
      setTargetLanguage('en');
    } else if (isEs && !isPt && !isEn) {
      setTargetLanguage('es');
    } else if (isPt) {
      setTargetLanguage('pt');
    } else {
      const currentUiLang = i18n.language;
      if (['pt', 'en', 'es'].includes(currentUiLang)) {
        setTargetLanguage(currentUiLang as 'pt' | 'en' | 'es');
      }
    }
  }, [jobDescription, i18n.language, mounted, isLangManual]);

  // Form Draft Persistence
  useEffect(() => {
    if (!mounted) return;
    saveCanvasFormDraft({
      profession,
      situation: situation ?? undefined,
      experienceType: experienceType ?? undefined,
      resumeStatus: resumeStatus ?? undefined,
      hasJob: hasJob ?? undefined,
      fromScratchData,
      jobDescription,
      email,
      selectedTemplate,
      selectedLanguage: targetLanguage,
      selectedLanguageManual: isLangManual,
      sourceMode,
      rawText,
      extractionId,
      extractionToken,
      extractionStatus,
      extractionSourceHash,
      canvasStep: step,
    });
  }, [
    jobDescription,
    profession,
    situation,
    experienceType,
    resumeStatus,
    hasJob,
    fromScratchData,
    email,
    selectedTemplate,
    targetLanguage,
    isLangManual,
    sourceMode,
    rawText,
    extractionId,
    extractionToken,
    extractionStatus,
    extractionSourceHash,
    step,
    mounted,
  ]);

  // File Draft Persistence (IndexedDB)
  useEffect(() => {
    if (!mounted) return;
    if (file) {
      saveDraftFile(file);
    } else {
      clearDraftFile();
    }
  }, [file, mounted]);

  const handleJobModeChange = (newMode: 'text' | 'example') => {
    setJobMode(newMode);
  };

  const handleCanvasLanguageChange = (language: 'pt' | 'en' | 'es') => {
    setTargetLanguage(language);
    setIsLangManual(true);
    if (step === 'language') goNext();
  };

  const handleCanvasTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    if (step === 'template') goNext();
  };

  const handleCanvasJobDescriptionChange = (value: string) => {
    setJobDescription(value);
    setHasJob(true);
    if (step === 'job' && jobMode === 'example' && value.trim()) goNext();
  };

  const handleSkipJob = () => {
    setHasJob(false);
    setStep('situation');
  };

  const handleProfileSelection = (selectedHasJob?: boolean) => {
    setError(null);
    if (step === 'resume_status' && resumeStatus === 'none') {
      setSourceMode(null);
      setStep('resume');
      return;
    }
    if (step === 'job_status' && selectedHasJob === false) {
      setStep('situation');
      return;
    }
    goNext();
  };

  const handleProfessionSelected = (
    selectedProfession: string,
    selectionSource: 'shortcut' | 'search',
  ) => {
    trackEvent('canvas_profession_selected', {
      profession: selectedProfession,
      professionFamily: getProfessionFamily(selectedProfession),
      selectionSource,
    });
  };

  const handleResumeStatusSelection = (status: CanvasResumeStatus) => {
    setResumeStatus(status);
    if (status === 'none') {
      setSourceMode(null);
      setRawText('');
      setStep('resume');
    }
  };

  // Reset jobMode to 'text' if description is empty
  useEffect(() => {
    if (!jobDescription.trim()) {
      setJobMode('text');
    }
  }, [jobDescription]);

  // Active Session Auto-Redirect
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    // Bypasses redirect if URL indicates recovery/session parameters
    if (params.get('resumeId') && params.get('token')) {
      router.replace(`/canvas/resultado${window.location.search}`);
      return;
    }

    try {
      const raw = localStorage.getItem(CANVAS_STATE_KEY);
      if (!raw) return;
      
      const parsed = JSON.parse(raw);
      // Verify TTL
      if (!parsed.savedAt || Date.now() - parsed.savedAt > CANVAS_STATE_TTL_MS) {
        localStorage.removeItem(CANVAS_STATE_KEY);
        return;
      }

      // Bypass redirect if new=true is explicitly set in query
      if (params.get('new') === 'true') {
        localStorage.removeItem(CANVAS_STATE_KEY);
        sessionStorage.removeItem('applin_assistant_context');
        sessionStorage.removeItem('applin_assistant_messages');
        sessionStorage.removeItem('applin_assistant_status');
        sessionStorage.removeItem('applin_assistant_index');
        return;
      }

      // Auto-redirect to result page if active session is still valid
      router.replace('/canvas/resultado');
    } catch {
      localStorage.removeItem(CANVAS_STATE_KEY);
    }
  }, [router]);

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const fromScratchCompleted = resumeStatus === 'none' && Boolean(
    fromScratchData.personalData.fullName.trim() &&
    fromScratchData.experiences.some((experience) => experience.role.trim() || experience.activities.trim()),
  );
  const resumeCompleted = Boolean(file || rawText.trim()) || fromScratchCompleted;
  const jobCompleted = hasJob === false || jobDescription.trim().length >= MIN_JOB_DESCRIPTION_LENGTH;
  const emailCompleted = emailValido;
  const formReady = resumeCompleted && jobCompleted && emailCompleted;

  // Smooth scroll to email section when job description is completed
  useEffect(() => {
    if (jobCompleted && !emailCompleted) {
      if (typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
        const timer = setTimeout(() => {
          document.getElementById('email')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [jobCompleted, emailCompleted]);

  useEffect(() => {
    if (!jobCompleted) return;
    setJobLengthValidationAttempted(false);
    if (jobLengthValidationTimerRef.current !== null) {
      clearTimeout(jobLengthValidationTimerRef.current);
      jobLengthValidationTimerRef.current = null;
    }
  }, [jobCompleted]);


  // Single-fire analytics events tracking for completion stages.
  // The ref is reset whenever the form mounts fresh (no draft restored)
  // so users who clear and re-fill can be tracked again in the same session.
  const trackedEventsRef = useRef({
    resume: false,
    job: false,
    email: false,
    ready: false,
  });

  // Reset tracking flags when the form is fully reset (all fields cleared)
  useEffect(() => {
    if (!mounted) return;
    if (!resumeCompleted && !jobCompleted && !emailCompleted) {
      trackedEventsRef.current = { resume: false, job: false, email: false, ready: false };
    }
  }, [mounted, resumeCompleted, jobCompleted, emailCompleted]);

  useEffect(() => {
    if (!mounted) return;
    const queryPersona = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('para') || undefined : undefined;
    const validPersona = queryPersona && isValidPersona(queryPersona) ? queryPersona : undefined;

    if (resumeCompleted && !trackedEventsRef.current.resume) {
      trackedEventsRef.current.resume = true;
      trackEvent('canvas_resume_completed', {
        ...(validPersona ? { persona: validPersona } : {}),
        locale: uiLocale,
        resume_mode: file ? 'file' : 'text',
      });
    }

    if (jobCompleted && !trackedEventsRef.current.job) {
      trackedEventsRef.current.job = true;
      trackEvent('canvas_job_completed', {
        ...(validPersona ? { persona: validPersona } : {}),
        locale: uiLocale,
        job_mode: jobMode,
      });
    }

    if (emailCompleted && !trackedEventsRef.current.email) {
      trackedEventsRef.current.email = true;
      trackEvent('canvas_email_completed', {
        ...(validPersona ? { persona: validPersona } : {}),
        locale: uiLocale,
      });
    }

    if (formReady && !trackedEventsRef.current.ready) {
      trackedEventsRef.current.ready = true;
      trackEvent('canvas_form_ready', {
        ...(validPersona ? { persona: validPersona } : {}),
        locale: uiLocale,
        resume_mode: file ? 'file' : 'text',
        job_mode: jobMode,
      });
    }
  }, [mounted, resumeCompleted, jobCompleted, emailCompleted, formReady, file, jobMode, uiLocale]);


  const isStepValid = useMemo(() => {
    switch (step) {
      case 'resume':
        if (resumeStatus === 'none') {
          return Boolean(
            fromScratchData.personalData.fullName.trim() &&
            fromScratchData.experiences.some(
              (experience) => experience.role.trim() || experience.activities.trim(),
            ),
          );
        }
        if (sourceMode === 'file') return !!file && !isResumeOcrProcessing && extractionStatus === 'completed';
        if (sourceMode === 'rawText') return rawText.trim().length >= 100;
        return false;
      case 'job':
        if (jobMode === 'text') {
          return jobDescription.trim().length >= MIN_JOB_DESCRIPTION_LENGTH;
        }
        if (jobMode === 'example') {
          return jobDescription.trim().length > 0;
        }
        return false;
      case 'language':
        return ['pt', 'en', 'es'].includes(targetLanguage);
      case 'profession':
        return profession.trim().length > 0;
      case 'situation':
        return situation !== null;
      case 'experience':
        return experienceType !== null;
      case 'resume_status':
        return resumeStatus !== null;
      case 'job_status':
        return hasJob !== null;
      case 'template':
        return !!selectedTemplate;
      case 'email_generation':
        return emailValido;
      default:
        return false;
    }
  }, [step, sourceMode, file, isResumeOcrProcessing, rawText, jobMode, jobDescription, targetLanguage, selectedTemplate, emailValido, profession, situation, experienceType, resumeStatus, hasJob, fromScratchData, extractionStatus]);

  const handleNextStep = useCallback(() => {
    if (!isStepValid) return;
    setError(null);

    // Track analytics for completed step
    trackEvent('canvas_step_completed', getAnalyticsParams(step));

    goNext();
  }, [step, isStepValid, getAnalyticsParams, goNext]);

  const handlePrevStep = useCallback(() => {
    goBack();
  }, [goBack]);

  const handleGenerateActual = async (
    offerCode: 'FREE' | Extract<BillingOfferCode, 'PDF_ONLY' | 'COMPLETE'> = 'FREE',
  ) => {
    if (isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      let fileBase64: string | null = null;
      if (file) {
        fileBase64 = await fileToBase64(file);
      }

      const payload: InputPayload = {
        profession,
        situation: situation ?? undefined,
        experienceType: experienceType ?? undefined,
        resumeStatus: resumeStatus ?? undefined,
        hasJob: hasJob ?? undefined,
        fromScratchData: resumeStatus === 'none' ? fromScratchData : undefined,
        email,
        rawText,
        fileBase64,
        fileName: file ? file.name : null,
        fileMimeType: file ? file.type : null,
        jobDescription,
        selectedTemplate,
        targetLanguage,
        extractionId,
        extractionToken,
        extractionSourceHash,
        savedAt: Date.now(),
      };

      persistInputPayload(payload);

      if (offerCode !== 'FREE') {
        const controller = new AbortController();
        const draft = await preparePublicDraft(payload, controller.signal);
        if (!draft.draftId || !draft.publicEditToken) {
          throw new Error('Não foi possível preparar o currículo para pagamento.');
        }

        const checkoutData = await checkoutTracker.startCheckoutFlow(offerCode, {
          email,
          resumeId: draft.draftId,
          publicEditToken: draft.publicEditToken,
        });

        if (checkoutData && checkoutData.orderId) {
          persistInputPayload({
            ...draft,
            preGenerationOffer: offerCode,
            pendingOrderId: checkoutData.orderId,
            savedAt: Date.now(),
          });
        }
        
        setIsGenerating(false);
        offerSelectionRef.current = false;
        return;
      }

      sessionStorage.removeItem('applin_assistant_context');
      sessionStorage.removeItem('applin_assistant_messages');
      sessionStorage.removeItem('applin_assistant_status');
      sessionStorage.removeItem('applin_assistant_index');
      router.push('/canvas/resultado');
    } catch (err) {
      console.error('Failed to prepare redirect payload:', err);
      const errorObj = err as Error;
      const isQuotaError = errorObj && (
        errorObj.name === 'QuotaExceededError' ||
        errorObj.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        (errorObj.message && errorObj.message.toLowerCase().includes('quota'))
      );

      if (file && !isQuotaError) {
        setError('canvas.errorFileRead');
      } else {
        setError('canvas.errorPrepareRedirect');
      }
      setIsGenerating(false);
      offerSelectionRef.current = false;
    }
  };

  const handleOfferSelection = (offerCode: 'FREE' | 'PDF_ONLY' | 'COMPLETE') => {
    if (isGenerating || offerSelectionRef.current) return;
    offerSelectionRef.current = true;
    trackEvent('cv_optimization_started_form', {
      locale: uiLocale,
      resume_mode: file ? 'file' : 'text',
      job_mode: jobMode,
    });
    trackEvent('pre_generation_offer_selected', { offerCode });
    if (offerCode === 'FREE') {
      trackEvent('pre_generation_free_selected', { offerCode });
    }
    void handleGenerateActual(offerCode);
  };

  useEffect(() => {
    if (step === 'offer') trackEvent('pre_generation_offer_viewed');
  }, [step]);

  const handleFileChange = (newFile: File | null) => {
    resetExtractionState();

    if (!newFile) {
      setFile(null);
      setFileName(null);
      setResumeLoadOrigin(null);
      return;
    }

    if (newFile.size > RESUME_MAX_FILE_SIZE_BYTES) {
      addToast(t('canvas.errorFileTooLarge'), 'error');
      setFile(null);
      setFileName(null);
      setResumeLoadOrigin(null);
      return;
    }

    const fileExtension = newFile.name.substring(newFile.name.lastIndexOf('.')).toLowerCase();
    if (
      !RESUME_ALLOWED_EXTENSIONS.includes(fileExtension) ||
      !RESUME_ALLOWED_MIME_TYPES.includes(newFile.type)
    ) {
      addToast(t('canvas.errorInvalidFileFormat'), 'error');
      setFile(null);
      setFileName(null);
      setResumeLoadOrigin(null);
      return;
    }

    const processValidFile = async () => {
      setIsResumeOcrProcessing(true);
      try {
        let sourceHash: string;
        let extractionRawText: string | undefined;
        let sourceType: 'png' | 'jpg' | 'jpeg' | undefined;

        if (isResumeImage(newFile)) {
          const extractedText = (await ocrService.extractText(newFile, uiLocale)).trim();
          if (extractedText.length < MIN_RESUME_OCR_CHARS) {
            addToast(t('canvas.errorResumeOcrTooShort'), 'error');
            setFile(null);
            setFileName(null);
            setResumeLoadOrigin(null);
            return;
          }
          setRawText(extractedText);
          extractionRawText = extractedText;
          sourceHash = await hashText(extractedText);
          sourceType = fileExtension === '.png' ? 'png' : fileExtension === '.jpeg' ? 'jpeg' : 'jpg';
        } else {
          setRawText('');
          sourceHash = await hashFile(newFile);
        }

        setFile(newFile);
        setFileName(newFile.name);
        setResumeLoadOrigin('fresh');
      setSourceMode('file');
      const ext = newFile.name.split('.').pop() || 'unknown';
      trackEvent('cv_file_uploaded', {
        fileExtension: ext.toLowerCase(),
        fileSize: newFile.size,
      });

        void startPreExtraction({
          file: isResumeImage(newFile) ? undefined : newFile,
          rawText: extractionRawText,
          sourceType,
          sourceHash,
        });
      } catch {
        addToast(t('canvas.errorFileRead'), 'error');
        setFile(null);
        setFileName(null);
        setResumeLoadOrigin(null);
      } finally {
        setIsResumeOcrProcessing(false);
      }
    };

    void processValidFile();
  };

  const handleCanvasInteraction = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('button, a, input, textarea, select, label, [role="button"], [data-canvas-interaction]')) {
      playCanvasClickSound();
    }
  };

  return (
    <div className="contents" onClickCapture={handleCanvasInteraction}>
      {/* Aragon-style Fixed Global Header */}
      <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <button
            type="button"
            onClick={handleGoToFormStart}
            className="group flex items-center gap-2 cursor-pointer shrink-0"
            aria-label={t('canvas.startForm', 'Início do formulário')}
          >
            {/* Mobile Logo: Compact, only 'applin' */}
            <Logo variant="applin" locale={targetLanguage} className="h-9 w-auto text-foreground transition-opacity group-hover:opacity-90 md:hidden" />
            {/* Desktop Logo: Full subtext */}
            <Logo
              variant="curriculos"
              locale={targetLanguage}
              className="hidden md:block h-10 w-auto text-foreground transition-opacity group-hover:opacity-90"
            />
          </button>

          {/* Progress Bar — flex-1 so it never overlaps logo or close button */}
          <div className="flex-1 min-w-0 mx-2 sm:mx-4">
            <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-3 rounded-full overflow-hidden border border-zinc-200/10">
              <div 
                className="bg-gradient-to-r from-orange-500 via-brand to-yellow-400 h-full transition-all duration-300 rounded-full" 
                style={{ width: `${((STEPS_ORDER.indexOf(step) + 1) / STEPS_ORDER.length) * 100}%` }} 
              />
            </div>
          </div>

          {/* Close Button X (Minimalist, borderless, backgroundless like Aragon) */}
          <button
            type="button"
            onClick={exitModalOpen ? () => setExitModalOpen(false) : handleOpenExitView}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 shrink-0"
            title={t('canvas.exit', 'Sair')}
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      </header>

      <div className="relative mt-4 flex w-full max-w-7xl flex-col gap-6 pb-28 transition-all duration-500 mx-auto px-4 sm:px-6 lg:px-8">
        {/* Left Column: Form */}
        <div className="flex flex-col gap-6 order-1 lg:order-none">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full">
            
            {/* Back Button (Back navigation inside wizard content) */}
            {exitModalOpen ? (
              <button
                type="button"
                onClick={() => setExitModalOpen(false)}
                className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors py-1.5 px-3 border border-border/60 rounded-xl bg-surface/40 backdrop-blur-sm self-start mb-4"
              >
                &larr; {t('canvas.back', 'Voltar')}
              </button>
            ) : (
              STEPS_ORDER.indexOf(step) > 0 && (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors py-1.5 px-3 border border-border/60 rounded-xl bg-surface/40 backdrop-blur-sm self-start mb-4"
                >
                  &larr; {t('canvas.back', 'Voltar')}
                </button>
              )
            )}

            <div className={cn("w-full transition-all duration-300", ['profession', 'situation', 'experience', 'resume_status', 'job_status', 'language'].includes(step) ? "max-w-3xl mx-auto" : "w-full")}>
              {/* Step Heading */}
            {exitModalOpen ? (
              <div className="mb-4 space-y-1.5 animate-in fade-in duration-300">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground" suppressHydrationWarning>
                  {t('canvas.exitModalTitle', 'Tem certeza que deseja sair?')}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium" suppressHydrationWarning>
                  {t('canvas.exitModalDesc', 'Não perca a chance de ver a análise de compatibilidade do seu currículo e a prévia gratuita otimizada por IA.')}
                </p>
              </div>
            ) : (
              <Suspense fallback={<CanvasStepHeadingFallback step={step} isNewResume={resumeStatus === 'none'} />}>
                <CanvasStepHeading step={step} isNewResume={resumeStatus === 'none'} />
              </Suspense>
            )}

            {/* Assistant Banner */}
            {!exitModalOpen && assistantContext && step === 'resume' && (
              <div className="mb-6 p-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm flex gap-3 items-start animate-in fade-in slide-in-from-top-2 duration-300">
                <Sparkles className="h-5 w-5 shrink-0 text-emerald-500 animate-pulse" />
                <div>
                  <p className="font-bold" suppressHydrationWarning>
                    {t(`assistant.canvas.bannerTitle.${assistantContext.objective}`)}
                  </p>
                  <p className="mt-1 text-muted-foreground font-medium leading-relaxed" suppressHydrationWarning>
                    {t(`assistant.canvas.bannerSubtitle.${assistantContext.objective}.${assistantContext.refinement}`)}
                  </p>
                </div>
              </div>
            )}

            {/* Exit Step Content or Form Content */}
            {exitModalOpen ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Testimonial card */}
                <div className="rounded-2xl border border-border/60 bg-surface/30 p-5 space-y-4">
                  <p className="text-xs sm:text-sm italic text-muted-foreground/90 leading-relaxed">
                    &ldquo;{EXIT_TESTIMONIALS[activeTestimonialIndex].text}&rdquo;
                  </p>
                  
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={EXIT_TESTIMONIALS[activeTestimonialIndex].image} 
                        alt={EXIT_TESTIMONIALS[activeTestimonialIndex].name} 
                        className="h-9 w-9 rounded-full object-cover ring-1 ring-border/50"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-foreground leading-none">
                          {EXIT_TESTIMONIALS[activeTestimonialIndex].name}
                        </h4>
                        <p className="text-[10px] text-muted-foreground/80 font-medium mt-0.5">
                          {EXIT_TESTIMONIALS[activeTestimonialIndex].role}
                        </p>
                      </div>
                    </div>

                    {/* 5-star rating */}
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <span 
                          key={i} 
                          className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-[3px] bg-emerald-500 text-white animate-in zoom-in duration-200"
                        >
                          <svg viewBox="0 0 20 20" fill="currentColor" className="h-2.5 w-2.5">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Secondary CTA: Sair do formulário */}
                <div className="pt-2">
                  <Button
                    type="button"
                    onClick={() => {
                      setExitModalOpen(false);
                      router.push('/');
                    }}
                    variant="outline"
                    className="w-full min-h-[3.2rem] rounded-xl text-xs sm:text-sm font-bold uppercase tracking-[0.05em] border-border/80 bg-zinc-150 hover:bg-zinc-200/80 text-muted-foreground hover:text-foreground cursor-pointer flex items-center justify-center transition-colors"
                  >
                    {t('canvas.exitModalLeave', 'Sair do formulário')}
                  </Button>
                </div>
              </div>
            ) : step === 'offer' && checkoutTracker.status !== 'idle' ? (
              <div className="flex flex-col items-center justify-center text-center p-6 sm:p-10 space-y-6 animate-in fade-in zoom-in-95 duration-500 max-w-md mx-auto rounded-2xl border border-border/40 bg-zinc-50 dark:bg-zinc-900/50 shadow-lg mt-8">
                {checkoutTracker.status === 'creating' && (
                  <>
                    <div className="h-14 w-14 rounded-full bg-amber-500/10 flex items-center justify-center animate-pulse">
                      <Loader2 className="h-7 w-7 text-amber-500 animate-spin" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-foreground">Otimizando currículo...</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Estamos preparando a versão otimizada com inteligência artificial e abrindo o ambiente de pagamento.
                      </p>
                    </div>
                  </>
                )}

                {(checkoutTracker.status === 'waiting' || checkoutTracker.status === 'popup_blocked') && (
                  <>
                    <div className="h-14 w-14 rounded-full bg-amber-500/10 flex items-center justify-center">
                      <Clock className="h-7 w-7 text-amber-500 animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-foreground">
                        {checkoutTracker.status === 'popup_blocked'
                          ? 'Janela de pagamento bloqueada'
                          : 'Aguardando confirmação do pagamento...'}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {checkoutTracker.status === 'popup_blocked'
                          ? 'Seu navegador impediu a abertura automática da janela de pagamento. Clique abaixo para abrir de forma segura.'
                          : 'Finalize o pagamento na janela do Mercado Pago. Esta tela será atualizada automaticamente.'}
                      </p>
                    </div>

                    <div className="w-full pt-2">
                      <Button
                        type="button"
                        onClick={checkoutTracker.reopenCheckout}
                        variant="brand"
                        className="w-full h-12 font-bold rounded-xl shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 uppercase tracking-wider text-xs"
                      >
                        {checkoutTracker.status === 'popup_blocked'
                          ? 'Abrir tela de pagamento'
                          : 'Abrir pagamento novamente'}
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground/80 pt-1">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground/60" />
                      <span>Verificando status em tempo real...</span>
                    </div>
                  </>
                )}

                {checkoutTracker.status === 'processing' && (
                  <>
                    <div className="h-14 w-14 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                      <Loader2 className="h-7 w-7 text-emerald-500 animate-spin" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-foreground">Pagamento confirmado!</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Estamos gerando seus arquivos PDF/DOCX e o relatório de compatibilidade ATS. Você será redirecionado em instantes...
                      </p>
                    </div>
                  </>
                )}

                {(checkoutTracker.status === 'error' || checkoutTracker.status === 'expired') && (
                  <>
                    <div className="h-14 w-14 rounded-full bg-red-500/10 flex items-center justify-center">
                      <AlertCircle className="h-7 w-7 text-red-500" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-foreground">
                        {checkoutTracker.status === 'expired' ? 'Sessão Expirada' : 'Ocorreu um erro'}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {checkoutTracker.status === 'expired'
                          ? 'O tempo limite de 30 minutos da preferência de pagamento expirou. Por favor, tente novamente.'
                          : 'Não conseguimos processar o pagamento ou verificar seu status. Tente novamente.'}
                      </p>
                    </div>

                    <div className="w-full pt-2">
                      <Button
                        type="button"
                        onClick={checkoutTracker.resetTracker}
                        variant="outline"
                        className="w-full h-11 font-semibold rounded-xl border-border/80 text-xs"
                      >
                        Selecionar outra oferta
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ) : step === 'offer' ? (
              <CanvasPreGenerationOffer
                billingRegion={billingRegion}
                language={i18n.language}
                disabled={isGenerating || checkoutTracker.status !== 'idle'}
                onSelect={handleOfferSelection}
              />
            ) : step === 'profession' || step === 'situation' || step === 'experience' || step === 'resume_status' || step === 'job_status' ? (
              <CanvasProfileQuestions
              step={step}
                profession={profession}
                situation={situation}
                experienceType={experienceType}
                resumeStatus={resumeStatus}
                hasJob={hasJob}
                onProfessionChange={setProfession}
                onSituationChange={setSituation}
                onExperienceChange={setExperienceType}
                onResumeStatusChange={handleResumeStatusSelection}
                onJobStatusChange={setHasJob}
                onSelect={handleProfileSelection}
                onProfessionSelected={handleProfessionSelected}
              />
            ) : step === 'resume' && resumeStatus === 'none' ? (
              <CanvasFromScratchForm value={fromScratchData} profession={profession} experienceType={experienceType} onChange={setFromScratchData} />
            ) : (
              <GuidedHeroForm
            jobDescription={jobDescription}
            rawText={rawText}
            sourceMode={sourceMode}
            fileName={fileName}
            isNewResume={resumeStatus === 'none'}
            onJobDescriptionChange={handleCanvasJobDescriptionChange}
            onRawTextChange={setRawText}
            onFileChange={handleFileChange}
            jobMode={jobMode}
            onJobModeChange={handleJobModeChange}
            onSkipJob={step === 'job' ? handleSkipJob : undefined}
            onSourceModeChange={setSourceMode}
            selectedTemplate={selectedTemplate}
            onTemplateChange={handleCanvasTemplateChange}
            selectedLanguage={targetLanguage}
            onLanguageChange={handleCanvasLanguageChange}
            isFlat
            visibleStep={step}
            showJobLengthValidation={jobLengthValidationAttempted && !jobCompleted}
            extractionStatus={extractionStatus}
            emailNode={
              <div className="space-y-4 pt-1 animate-in fade-in duration-300">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-bold text-foreground" suppressHydrationWarning>
                    {t('canvas.emailLabel')}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('canvas.emailPlaceholder')}
                    suppressHydrationWarning
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    className={cn(
                      "h-12 rounded-xl border border-border bg-background px-4 text-sm transition-all placeholder:text-muted-foreground/60 hover:border-brand/30 focus:border-brand focus:ring-2 focus:ring-brand/30",
                      !emailValido && email.length > 0 && "border-red-500/50"
                    )}
                  />
                  <p className="px-1 text-[11px] font-medium leading-relaxed text-muted-foreground/80" suppressHydrationWarning>
                    {t('canvas.emailExplanation')}
                  </p>
                </div>
              </div>
            }
          />
        )}

          {error && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
              <p className="text-sm font-medium text-destructive">{error.startsWith('canvas.error') ? t(error) : error}</p>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Sticky Bottom Footer CTA (Aragon-style with color reflection line) */}
      {step !== 'offer' && <div className="fixed bottom-0 left-0 right-0 z-40 bg-background/85 backdrop-blur-md border-t border-border/40 py-4 flex items-center justify-center px-4 shadow-[0_-12px_30px_-5px_rgba(217,154,0,0.06)] dark:shadow-[0_-12px_30px_-5px_rgba(217,154,0,0.03)]">
        {/* Soft orange reflection above the CTA, matching the brand accent. */}
        <div className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.24),transparent_68%)] blur-xl" />
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand/70 to-transparent" />
        <div className="w-full max-w-xs flex flex-col gap-2">
          <Button
            onClick={exitModalOpen ? () => setExitModalOpen(false) : handleNextStep}
            disabled={exitModalOpen ? false : (!mounted || !isStepValid || isGenerating)}
            suppressHydrationWarning
            variant="brand"
            className="min-h-[3.2rem] h-auto py-2.5 px-4 w-full rounded-xl text-[13px] font-bold uppercase tracking-[0.1em] shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 disabled:opacity-50 disabled:shadow-brand/0 text-zinc-900 dark:text-zinc-950 cursor-pointer whitespace-normal text-center flex items-center justify-center"
          >
            {isGenerating ? (
              <div className="flex items-center gap-2 justify-center">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span suppressHydrationWarning>{t('canvas.generating', 'Otimizando...')}</span>
              </div>
            ) : exitModalOpen ? (
              <span suppressHydrationWarning>{t('canvas.exitModalStay', 'Ver meu currículo otimizado')}</span>
            ) : step === 'email_generation' ? (
              <span suppressHydrationWarning>{t('canvas.step2Cta', 'Analisar meu currículo')}</span>
            ) : (
              <span suppressHydrationWarning>{t('canvas.continue', 'Continuar')}</span>
            )}
          </Button>
          {!exitModalOpen && step === 'email_generation' && (
            <p suppressHydrationWarning className="text-center text-[9px] text-muted-foreground/80 leading-relaxed">
              {t('canvas.preGenerationNotice', 'Análise e prévia gratuitas. Você só paga se decidir baixar os arquivos.')}
            </p>
          )}
        </div>
      </div>}

      <LanguagePickerModal
        open={languagePickerOpen}
        onOpenChange={setLanguagePickerOpen}
        selectedLanguage={targetLanguage}
        onSelect={(lang) => {
          setTargetLanguage(lang);
          setIsLangManual(true);
          setLanguagePickerOpen(false);
        }}
      />

    </div>
    </div>
  );
}
