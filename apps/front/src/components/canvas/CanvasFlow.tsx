'use client';

import { useState, useEffect, useRef, Suspense, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useCanvasPersona, isValidPersona } from '@/hooks/useCanvasPersona';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Loader2, Settings, Layout, Globe, ChevronDown, ChevronUp, ChevronRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { useToastStore } from '@/store/toastStore';
import { TemplatePickerModal } from '@/components/curriculos/TemplatePickerModal';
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

const CANVAS_STATE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/** Inner component that safely reads ?para= via useSearchParams (requires Suspense boundary). */
function CanvasPersonaHeading() {
  const { title, subtitle } = useCanvasPersona();
  return (
    <div className="mb-4 space-y-1">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-foreground" suppressHydrationWarning>
        {title}
      </h1>
      <p className="text-xs sm:text-sm md:text-base font-medium text-muted-foreground" suppressHydrationWarning>
        {subtitle}
      </p>
    </div>
  );
}

/** Static fallback shown during Suspense resolution — uses the generic canvas copy. */
function CanvasPersonaHeadingFallback() {
  const { t } = useTranslation();
  return (
    <div className="mb-4 space-y-1">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-foreground" suppressHydrationWarning>
        {t('canvas.pageTitle')}
      </h1>
      <p className="text-xs sm:text-sm md:text-base font-medium text-muted-foreground" suppressHydrationWarning>
        {t('canvas.pageSubtitle')}
      </p>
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
  const [jobDescription, setJobDescription] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'file' | 'rawText' | null>(null);
  const [jobMode, setJobMode] = useState<'text' | 'ocr' | 'example'>('text');
  const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [isLangManual, setIsLangManual] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');

  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Encoding/Redirect State
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<'resume' | 'job'>('resume');
  const resumeAutoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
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
    };
  }, []);

  const completeResumeStep = useCallback(() => {
    if (!resumeStepCompletedTrackedRef.current) {
      trackEvent('canvas_step_completed', getAnalyticsParams('resume'));
      resumeStepCompletedTrackedRef.current = true;
    }
    setStep('job');
  }, [getAnalyticsParams]);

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

          // Restore file if sourceMode is 'file'
          if (draft.sourceMode === 'file') {
            const savedFile = await loadDraftFile();
            if (savedFile) {
              setFile(savedFile);
              setFileName(savedFile.name);
            }
          }
        }
      } catch {
        // Silently ignore recovery load failures
      } finally {
        setMounted(true);
      }
    };
    initDraft();
  }, []);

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
    });
  }, [jobDescription, email, selectedTemplate, targetLanguage, isLangManual, sourceMode, rawText, mounted]);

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
      const remaining = MIN_JOB_DESCRIPTION_LENGTH - jobLength;
      setError(t('canvas.errorJobTooShort', {
        min: MIN_JOB_DESCRIPTION_LENGTH,
        remaining
      }));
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
        savedAt: Date.now(),
      };

      persistInputPayload(payload);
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

  const handleFileChange = (newFile: File | null) => {
    if (resumeAutoAdvanceTimerRef.current !== null) {
      clearTimeout(resumeAutoAdvanceTimerRef.current);
      resumeAutoAdvanceTimerRef.current = null;
    }

    if (newFile) {
      // Size validation: 5MB limit
      if (newFile.size > 5 * 1024 * 1024) {
        addToast(t('canvas.errorFileTooLarge'), 'error');
        setFile(null);
        setFileName(null);
        return;
      }
      // Format validation: pdf, doc, docx
      const validExtensions = ['.pdf', '.doc', '.docx'];
      const fileExtension = newFile.name.substring(newFile.name.lastIndexOf('.')).toLowerCase();
      if (!validExtensions.includes(fileExtension)) {
        addToast(t('canvas.errorInvalidFileFormat'), 'error');
        setFile(null);
        setFileName(null);
        return;
      }
    }
    setFile(newFile);
    setFileName(newFile?.name || null);
    if (newFile) {
      setSourceMode('file');
      const ext = newFile.name.split('.').pop() || 'unknown';
      trackEvent('cv_file_uploaded', {
        fileExtension: ext.toLowerCase(),
        fileSize: newFile.size,
      });

      resumeAutoAdvanceTimerRef.current = setTimeout(() => {
        resumeAutoAdvanceTimerRef.current = null;
        completeResumeStep();
      }, 800);
    }
  };

  return (
    <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[54%_1fr] xl:grid-cols-[56%_1fr] lg:gap-8 xl:gap-10">
      {/* Left Column: Form */}
      <div className="flex flex-col gap-6 order-1 lg:order-none">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full">
          <Suspense fallback={<CanvasPersonaHeadingFallback />}>
            <CanvasPersonaHeading />
          </Suspense>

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

          {/* Step Heading */}
          <div className="mb-4 space-y-1.5 animate-in fade-in duration-300">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground" suppressHydrationWarning>
              {step === 'resume'
                ? t('canvas.step1MainTitle')
                : t('canvas.step2MainTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium" suppressHydrationWarning>
              {step === 'resume'
                ? t('canvas.step1Support')
                : t('canvas.step2Support')}
            </p>
          </div>

          <GuidedHeroForm
            jobDescription={jobDescription}
            rawText={rawText}
            sourceMode={sourceMode}
            fileName={fileName}
            onJobDescriptionChange={setJobDescription}
            onRawTextChange={setRawText}
            onSourceModeChange={(mode) => {
              if (resumeAutoAdvanceTimerRef.current !== null) {
                clearTimeout(resumeAutoAdvanceTimerRef.current);
                resumeAutoAdvanceTimerRef.current = null;
              }
              setSourceMode(mode);
              trackEvent('cv_source_selected', { mode });
            }}
            onFileChange={handleFileChange}
            onJobModeChange={handleJobModeChange}
            isFlat
            visibleStep={step}
            emailNode={
              <div className="space-y-2 pt-1">
                <Label htmlFor="email" className="text-sm font-bold text-foreground flex items-center gap-2" suppressHydrationWarning>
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
                  className={`h-12 rounded-xl border border-border bg-background px-4 text-sm transition-all placeholder:text-muted-foreground/60 hover:border-border/80 focus:border-brand focus:ring-2 focus:ring-brand/30 ${!emailValido && email.length > 0 ? 'border-red-500/50' : ''}`}
                />
                <p className="text-[11px] text-muted-foreground/80 font-medium" suppressHydrationWarning>
                  {t('canvas.emailExplanation')}
                </p>
                <div className="text-center pt-1">
                  <p className="text-[11px] text-muted-foreground/60" suppressHydrationWarning>
                    {t('canvas.privacyConsent')}{' '}
                    <a href={privacyHref} target="_blank" rel="noopener noreferrer" className="underline hover:text-muted-foreground transition-colors">
                      {t('canvas.privacyLink')}
                    </a>.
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
          {/* Customize Settings toggler */}
          <div>
            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors mx-auto sm:mx-0 cursor-pointer"
              suppressHydrationWarning
            >
              <Settings className="h-3.5 w-3.5" />
              <span suppressHydrationWarning>{t('canvas.customizeSettings')}</span>
              {showSettings ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
            
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 pt-3 opacity-90 transition-opacity">
                    {/* Language */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70" suppressHydrationWarning>
                        {t('canvas.language')}
                      </label>
                      <button
                        type="button"
                        onClick={() => setLanguagePickerOpen(true)}
                        className="flex h-9 w-full items-center gap-3 rounded-md border border-border bg-white/[0.02] px-3 text-left transition-all hover:border-brand/40 hover:bg-brand/5 cursor-pointer"
                      >
                        <Globe className="h-3.5 w-3.5 shrink-0 text-brand/80" />
                        <span className="flex-1 truncate text-xs font-medium text-foreground">
                          {getLanguageLabel(targetLanguage)}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                      </button>
                    </div>

                    {/* Template */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70" suppressHydrationWarning>
                        {t('canvas.template')}
                      </label>
                      <button
                        type="button"
                        onClick={() => setTemplatePickerOpen(true)}
                        className="flex h-9 w-full items-center gap-3 rounded-md border border-border bg-white/[0.02] px-3 text-left transition-all hover:border-brand/40 hover:bg-brand/5 cursor-pointer"
                      >
                        <Layout className="h-3.5 w-3.5 shrink-0 text-brand/80" />
                        <span className="flex-1 truncate text-xs font-medium capitalize text-foreground">{selectedTemplate}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {step === 'job' ? (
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
                <span suppressHydrationWarning>{t('canvas.step2Cta', { defaultValue: 'Analisar meu currículo para esta vaga' })}</span>
              )}
            </Button>
          ) : (
            sourceMode === 'rawText' && (
              <Button
                onClick={() => {
                  completeResumeStep();
                }}
                disabled={!rawText.trim()}
                suppressHydrationWarning
                className="min-h-[3.5rem] h-auto py-3 px-4 w-full rounded-xl text-xs sm:text-[13px] font-bold uppercase tracking-[0.1em] shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 disabled:opacity-50 disabled:shadow-brand/20 text-zinc-900 dark:text-zinc-950 cursor-pointer whitespace-normal text-center flex items-center justify-center"
                variant="brand"
              >
                <span suppressHydrationWarning>{t('canvas.continueBtn', { defaultValue: 'Continuar' })}</span>
              </Button>
            )
          )}

          {step === 'job' && (
            <div className="flex flex-col items-center justify-center gap-3 text-[11px] font-medium text-muted-foreground/70 text-center animate-in fade-in duration-200">
              <span suppressHydrationWarning>{t('canvas.step2CtaAuxiliary')}</span>
              <button
                type="button"
                onClick={handleBackToResume}
                className="font-semibold text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
                suppressHydrationWarning
              >
                {t('canvas.backToResume')}
              </button>
            </div>
          )}
        </div>
      </div>

      <TemplatePickerModal
        open={templatePickerOpen}
        onOpenChange={setTemplatePickerOpen}
        selectedTemplate={selectedTemplate}
        onSelect={(template) => {
          setSelectedTemplate(template);
          setTemplatePickerOpen(false);
        }}
      />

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
