'use client';

import { useState, useEffect, useRef, Suspense, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useCanvasPersona, isValidPersona } from '@/hooks/useCanvasPersona';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Loader2, ChevronRight, Check, Languages, Sparkles } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { api } from '@/lib/api';
import { useToastStore } from '@/store/toastStore';
import { LanguagePickerModal, getLanguageLabel } from '@/components/curriculos/LanguagePickerModal';
import SkeletonPreview from './SkeletonPreview';
import { cn } from '@/lib/utils';
import { MIN_JOB_DESCRIPTION_LENGTH } from '@/lib/jobDescription';
import { InputPayload } from './resultTypes';
import { fileToBase64 } from './fileEncoding';
import { persistInputPayload, CANVAS_STATE_KEY, saveCanvasFormDraft, loadCanvasFormDraft, saveDraftFile, loadDraftFile, clearDraftFile } from './canvasRecovery';
import { MOCK_JOBS } from '@/lib/mockJobs';
import { getInstitutionalRoutePath } from '@/lib/seo/institutional-routes';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';
import { ocrService } from '@/services/ocr.service';

const CANVAS_STATE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const JOB_LENGTH_VALIDATION_VISIBLE_MS = 3500;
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

function CanvasStepHeading({ step }: { step: 'resume' | 'job' }) {
  const { title, subtitle } = useCanvasPersona();
  const { t } = useTranslation();
  const stepTitle = step === 'resume' ? title : t('canvas.step2MainTitle');
  const stepSubtitle = step === 'resume' ? subtitle : null;

  return (
    <div className="mb-4 space-y-1.5 animate-in fade-in duration-300">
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

function CanvasStepHeadingFallback({ step }: { step: 'resume' | 'job' }) {
  const { t } = useTranslation();
  return (
    <div className="mb-4 space-y-1.5 animate-in fade-in duration-300">
      <h1 className="text-lg sm:text-xl font-bold tracking-tight text-foreground" suppressHydrationWarning>
        {step === 'resume' ? t('canvas.step1MainTitle') : t('canvas.step2MainTitle')}
      </h1>
      {step === 'resume' && (
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium" suppressHydrationWarning>
          {t('canvas.step1Support')}
        </p>
      )}
    </div>
  );
}

export default function CanvasFlow() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const addToast = useToastStore((state) => state.addToast);
  const uiLocale: RouteUiLanguage = i18n.language.startsWith('en') ? 'en' : i18n.language.startsWith('es') ? 'es' : 'pt';
  const privacyHref = getInstitutionalRoutePath('privacidade', uiLocale);

  // Form State
  const [email, setEmail] = useState('');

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
  const [sourceMode, setSourceMode] = useState<'file' | 'rawText' | null>(null);
  const [jobMode, setJobMode] = useState<'text' | 'ocr' | 'example'>('text');
  const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [isLangManual, setIsLangManual] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');

  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  
  // Encoding/Redirect State
  const [isGenerating, setIsGenerating] = useState(false);
  const [isResumeOcrProcessing, setIsResumeOcrProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractionId, setExtractionId] = useState<string | undefined>();
  const [extractionToken, setExtractionToken] = useState<string | undefined>();
  const [extractionStatus, setExtractionStatus] = useState<ExtractionStatus>('idle');
  const [extractionSourceHash, setExtractionSourceHash] = useState<string | undefined>();
  const [jobLengthValidationAttempted, setJobLengthValidationAttempted] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<'resume' | 'job'>('resume');
  const resumeAutoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const extractionAbortRef = useRef<AbortController | null>(null);
  const activeExtractionHashRef = useRef<string | undefined>(undefined);
  const jobLengthValidationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeStepCompletedTrackedRef = useRef(false);

  const getAnalyticsParams = useCallback((stepName: 'resume' | 'job' | 'result') => {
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

  const lastStepViewedRef = useRef<'resume' | 'job' | null>(null);
  useEffect(() => {
    if (mounted && lastStepViewedRef.current !== step) {
      trackEvent('canvas_step_viewed', getAnalyticsParams(step));
      lastStepViewedRef.current = step;
    }
  }, [step, mounted, getAnalyticsParams]);

  useEffect(() => {
    return () => {
      if (resumeAutoAdvanceTimerRef.current !== null) {
        clearTimeout(resumeAutoAdvanceTimerRef.current);
      }
      extractionAbortRef.current?.abort();
      if (jobLengthValidationTimerRef.current !== null) {
        clearTimeout(jobLengthValidationTimerRef.current);
      }
    };
  }, []);

  const completeResumeStep = useCallback(() => {
    if (!resumeStepCompletedTrackedRef.current) {
      trackEvent('canvas_step_completed', getAnalyticsParams('resume'));
      resumeStepCompletedTrackedRef.current = true;
    }
    setStep('job');
  }, [getAnalyticsParams]);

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

  const scheduleFreshResumeAdvance = useCallback(() => {
    resumeAutoAdvanceTimerRef.current = setTimeout(() => {
      resumeAutoAdvanceTimerRef.current = null;
      completeResumeStep();
    }, 800);
  }, [completeResumeStep]);

  const handleBackToResume = useCallback(() => {
    if (resumeAutoAdvanceTimerRef.current !== null) {
      clearTimeout(resumeAutoAdvanceTimerRef.current);
      resumeAutoAdvanceTimerRef.current = null;
    }
    trackEvent('canvas_step_back_clicked', getAnalyticsParams('job'));
    setStep('resume');
  }, [getAnalyticsParams]);


  useEffect(() => {
    const initDraft = async () => {
      try {
        const draft = loadCanvasFormDraft();
        if (draft) {
          if (draft.email) setEmail(draft.email);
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
        }
      } catch {
        // Silently ignore recovery load failures
      } finally {
        setMounted(true);
      }
    };
    initDraft();
  }, [resetExtractionState]);

  useEffect(() => {
    if (!mounted || resumeLoadOrigin !== 'restored' || !extractionId || !extractionToken) {
      return;
    }

    let cancelled = false;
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
        setExtractionStatus(data.status === 'expired' ? 'failed' : data.status);
      } catch {
        if (!cancelled) setExtractionStatus('failed');
      }
    };

    void checkStatus();

    return () => {
      cancelled = true;
    };
  }, [mounted, resumeLoadOrigin, extractionId, extractionToken]);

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
    });
  }, [
    jobDescription,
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

  const handleJobModeChange = (newMode: 'text' | 'ocr' | 'example') => {
    setJobMode((prev) => {
      if (newMode === 'text' && prev === 'ocr') {
        return 'ocr';
      }
      return newMode;
    });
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
  const resumeCompleted = Boolean(file || rawText.trim());
  const jobCompleted = jobDescription.trim().length >= MIN_JOB_DESCRIPTION_LENGTH;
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
      resumeStepCompletedTrackedRef.current = false;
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

  const handleGenerate = async () => {
    if (!file && !rawText.trim()) {
      setError('canvas.errorNoResume');
      setStep('resume');
      return;
    }

    const jobLength = jobDescription.trim().length;
    if (jobLength < MIN_JOB_DESCRIPTION_LENGTH) {
      if (jobLengthValidationTimerRef.current !== null) {
        clearTimeout(jobLengthValidationTimerRef.current);
      }
      setJobLengthValidationAttempted(true);
      setError(null);
      jobLengthValidationTimerRef.current = setTimeout(() => {
        setJobLengthValidationAttempted(false);
        jobLengthValidationTimerRef.current = null;
      }, JOB_LENGTH_VALIDATION_VISIBLE_MS);
      // Focus the job textarea
      setTimeout(() => {
        document.getElementById('formulario-geracao')?.focus();
      }, 50);
      return;
    }

    if (!emailValido) {
      setError('canvas.errorInvalidEmail');
      // Focus the email field
      setTimeout(() => {
        document.getElementById('email')?.focus();
      }, 50);
      return;
    }

    trackEvent('canvas_step_completed', getAnalyticsParams('job'));

    const queryPersona = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('para') || undefined : undefined;
    const validPersona = queryPersona && isValidPersona(queryPersona) ? queryPersona : undefined;
    trackEvent('cv_optimization_started_form', {
      ...(validPersona ? { persona: validPersona } : {}),
      locale: uiLocale,
      resume_mode: file ? 'file' : 'text',
      job_mode: jobMode,
    });

    await handleGenerateActual();
  };

  const handleGenerateActual = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      let fileBase64: string | null = null;
      if (file) {
        fileBase64 = await fileToBase64(file);
      }

      const payload: InputPayload = {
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
    }
  };

  const handleRestoredResumeContinue = async () => {
    if (
      resumeLoadOrigin === 'restored' &&
      extractionStatus !== 'processing' &&
      extractionStatus !== 'completed'
    ) {
      try {
        if (file) {
          if (isResumeImage(file) && rawText.trim()) {
            const restoredHash = await hashText(rawText);
            void startPreExtraction({
              rawText,
              sourceType: file.name.toLowerCase().endsWith('.png')
                ? 'png'
                : file.name.toLowerCase().endsWith('.jpeg')
                  ? 'jpeg'
                  : 'jpg',
              sourceHash: restoredHash,
            });
          } else {
            const restoredHash = await hashFile(file);
            void startPreExtraction({ file, sourceHash: restoredHash });
          }
        } else if (rawText.trim()) {
          const restoredHash = await hashText(rawText);
          void startPreExtraction({ rawText, sourceHash: restoredHash });
        }
      } catch {
        setExtractionStatus('failed');
      }
    }

    completeResumeStep();
  };

  const handleFileChange = (newFile: File | null) => {
    if (resumeAutoAdvanceTimerRef.current !== null) {
      clearTimeout(resumeAutoAdvanceTimerRef.current);
      resumeAutoAdvanceTimerRef.current = null;
    }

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
        scheduleFreshResumeAdvance();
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

  return (
    <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[54%_1fr] xl:grid-cols-[56%_1fr] lg:gap-8 xl:gap-10">
      {/* Left Column: Form */}
      <div className="flex flex-col gap-6 order-1 lg:order-none">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full">
          {/* Progress Bar */}
          <div className="mb-4 flex w-full min-w-0 items-center gap-1 rounded-2xl border border-border/60 bg-surface/60 p-2 text-[11px] font-semibold sm:gap-2 sm:p-3 sm:text-xs">
            <button
              type="button"
              onClick={() => {
                if (step === 'job') handleBackToResume();
              }}
              className={cn(
                "flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1.5 py-1 text-center text-[10px] font-bold transition-all sm:px-2.5 sm:text-xs sm:font-semibold",
                step === 'resume'
                  ? (resumeCompleted ? "bg-emerald-500/20 text-emerald-500 ring-1 ring-emerald-500/30" : "bg-brand/15 text-brand ring-1 ring-brand/30")
                  : (resumeCompleted ? "bg-emerald-500/10 text-emerald-500" : "text-muted-foreground/60")
              )}
            >
              {resumeCompleted && <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
              <span className="min-w-0 whitespace-normal leading-tight" suppressHydrationWarning>
                {resumeCompleted && step === 'job' ? t('canvas.stepCvDone') : t('canvas.stepCv')}
              </span>
            </button>
            <ChevronRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-muted-foreground/40 shrink-0" />
            {resumeCompleted ? (
              <button
                type="button"
                onClick={() => setStep('job')}
                className={cn(
                  "flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl px-1.5 py-1 text-center text-[10px] font-bold transition-all sm:px-2.5 sm:text-xs sm:font-semibold",
                  step === 'job'
                    ? (jobCompleted ? "bg-emerald-500/20 text-emerald-500 ring-1 ring-emerald-500/30" : "bg-brand/15 text-brand ring-1 ring-brand/30")
                    : (jobCompleted ? "bg-emerald-500/10 text-emerald-500" : "text-muted-foreground/70")
                )}
              >
                {jobCompleted && <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
                <span className="min-w-0 whitespace-normal leading-tight" suppressHydrationWarning>{t('canvas.stepJob')}</span>
              </button>
            ) : (
              <span className="flex min-w-0 flex-1 items-center justify-center rounded-xl px-1.5 py-1 text-center text-[10px] font-bold text-muted-foreground/70 sm:px-2.5 sm:text-xs sm:font-semibold">
                <span className="min-w-0 whitespace-normal leading-tight" suppressHydrationWarning>{t('canvas.stepJob')}</span>
              </span>
            )}
            <ChevronRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-muted-foreground/40 shrink-0" />
            <span className="flex min-w-0 flex-1 items-center justify-center rounded-xl px-1.5 py-1 text-center text-[10px] font-bold text-muted-foreground/80 sm:px-2.5 sm:text-xs sm:font-semibold">
              <span className="min-w-0 whitespace-normal leading-tight" suppressHydrationWarning>{t('canvas.stepAnalysis')}</span>
            </span>
          </div>

          <Suspense fallback={<CanvasStepHeadingFallback step={step} />}>
            <CanvasStepHeading step={step} />
          </Suspense>

          {assistantContext && step === 'resume' && (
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

          <GuidedHeroForm
            jobDescription={jobDescription}
            rawText={rawText}
            sourceMode={sourceMode}
            fileName={fileName}
            onJobDescriptionChange={setJobDescription}
            onRawTextChange={setRawText}
            onFileChange={handleFileChange}
            onJobModeChange={handleJobModeChange}
            isFlat
            visibleStep={step}
            showJobLengthValidation={jobLengthValidationAttempted && !jobCompleted}
            emailNode={
              <div className="space-y-4 pt-1">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="email" className="text-sm font-bold text-foreground" suppressHydrationWarning>
                      {t('canvas.emailLabel')}
                    </Label>
                    <button
                      type="button"
                      onClick={() => setLanguagePickerOpen(true)}
                      className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md border border-border/80 bg-background px-2 text-[10px] font-semibold leading-none text-muted-foreground/80 transition-colors hover:border-brand/35 hover:bg-brand/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35"
                      aria-label={t('canvas.changeLanguage')}
                      title={t('canvas.changeLanguage')}
                    >
                      <Languages className="h-3 w-3" aria-hidden="true" />
                      <span suppressHydrationWarning>{getLanguageLabel(targetLanguage)}</span>
                    </button>
                  </div>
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

          {error && (
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
              <p className="text-sm font-medium text-destructive">{error.startsWith('canvas.error') ? t(error) : error}</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Preview & Submit */}
      <div className="order-2 w-full min-w-0 lg:order-none z-10 lg:sticky lg:top-4 lg:self-start flex flex-col gap-6">
        <div className="order-2 lg:order-1">
          <SkeletonPreview
            jobDescription={jobDescription}
            hasResume={sourceMode === 'rawText' ? rawText.trim().length > 0 : !!fileName}
            rawText={rawText}
            fileName={fileName}
            file={file}
          />
        </div>

        <div className="space-y-4 order-1 lg:order-2">
          {step === 'job' ? (
            <div className="space-y-2">
              <Button
                onClick={handleGenerate}
                disabled={!mounted || isGenerating}
                suppressHydrationWarning
                className="min-h-[3.5rem] h-auto py-3 px-4 w-full rounded-xl text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 disabled:opacity-100 disabled:shadow-brand/20 text-zinc-900 dark:text-zinc-950 cursor-pointer whitespace-normal text-center flex items-center justify-center"
                variant="brand"
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2 justify-center">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span suppressHydrationWarning>{t('canvas.generating')}</span>
                  </div>
                ) : (
                  <span suppressHydrationWarning>{t('canvas.step2Cta')}</span>
                )}
              </Button>
              <p suppressHydrationWarning className="text-center text-[10px] sm:text-[11px] text-muted-foreground leading-relaxed px-1">
                {t('canvas.preGenerationNotice')}
              </p>
            </div>
          ) : (
            step === 'resume' &&
            resumeCompleted &&
            resumeLoadOrigin === 'restored' &&
            mounted && (
              <Button
                onClick={() => {
                  void handleRestoredResumeContinue();
                }}
                disabled={!mounted || isResumeOcrProcessing}
                suppressHydrationWarning
                className="min-h-[3.5rem] h-auto py-3 px-4 w-full rounded-xl text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 disabled:opacity-50 disabled:shadow-brand/20 text-zinc-900 dark:text-zinc-950 cursor-pointer whitespace-normal text-center flex items-center justify-center"
                variant="brand"
              >
                <span suppressHydrationWarning>{t('canvas.continueToJob')}</span>
              </Button>
            )
          )}

          {step === 'job' && (
            <div className="flex flex-col items-center justify-center gap-3 text-[11px] font-medium text-muted-foreground/70 text-center animate-in fade-in duration-200">
              <span suppressHydrationWarning>
                {t('canvas.continueConsent')}{' '}
                <a href={privacyHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-muted-foreground transition-colors">
                  {t('canvas.privacyLink')}
                </a>.
              </span>
            </div>
          )}
        </div>
      </div>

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
  );
}
