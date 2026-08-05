'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation, Trans } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertCircle, CheckCircle2, Loader2, FileText, 
  X, ExternalLink, TrendingUp, ArrowDown, Tag, Lock
} from 'lucide-react';

import { api } from '@/lib/api';
import { trackEvent, identifyUser } from '@/lib/analytics';
import { getAttributionSnapshot } from '@/lib/attribution';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useCheckout } from '@/hooks/useCheckout';
import { formatOfferPrice } from '@/lib/billing';
import { useSupportChannel } from '@/hooks/useSupportChannel';
import { useBillingRegion } from '@/hooks/useBillingRegion';
import { resumesService } from '@/services/resumes.service';
import {
  DEFAULT_PUBLIC_RESUME_ACCESS,
  pickBasicResumeEditData,
  type ResumeAccess,
} from '@/lib/resumeAccess';


import { 
  InputPayload, ResultPageStatus, ResultError, 
  REVEAL_ORDER, RevealSection 
} from './resultTypes';
import { base64ToFile } from './fileEncoding';
import { 
  readInputPayload, clearInputPayload, clearDraftExtractionState,
  CANVAS_STATE_KEY, loadDraftFile, loadCanvasFormDraft 
} from './canvasRecovery';

import EditResumeModal from '@/components/curriculos/EditResumeModal';
import { TemplatePickerModal } from '@/components/curriculos/TemplatePickerModal';
import { LanguagePickerModal } from '@/components/curriculos/LanguagePickerModal';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import GeneratingSteps from '@/components/canvas/GeneratingSteps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ResumeAnalysis } from '@/types';
import { MOCK_JOBS } from '@/lib/mockJobs';

interface PublicGenerateResponse {
  resumeId: string;
  previewData: Record<string, unknown>;
  originalData?: Record<string, unknown>;
  analysis?: ResumeAnalysis | null;
  publicEditToken?: string | null;
  access?: ResumeAccess;
}

interface CanvasPersistedState {
  email: string;
  resumeId: string;
  publicEditToken: string;
  previewData: Record<string, unknown>;
  originalData?: Record<string, unknown>;
  analysisData: ResumeAnalysis | null;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  jobDescription?: string;
  access?: ResumeAccess;
  savedAt: number;
}

const CANVAS_STATE_TTL_MS = 24 * 60 * 60 * 1000;

// Skeletons
function SkeletonScore() {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft animate-pulse">
      <div className="h-4 w-32 rounded bg-muted/60 mb-3" />
      <div className="flex items-baseline gap-3 mb-3">
        <div className="h-10 w-20 rounded bg-muted/60" />
        <div className="h-4 w-40 rounded bg-muted/60" />
      </div>
      <div className="h-2 w-full rounded-full bg-muted/40 mb-4" />
      <div className="h-12 w-full rounded-xl bg-muted/60" />
    </div>
  );
}

function SkeletonImprovements() {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft space-y-4 animate-pulse">
      <div className="h-5 w-40 rounded bg-muted/60 mb-2" />
      <div className="flex items-start gap-3">
        <div className="h-4 w-4 rounded-full bg-muted/60 mt-0.5 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-2/3 rounded bg-muted/60" />
          <div className="h-3 w-5/6 rounded bg-muted/60" />
        </div>
      </div>
      <div className="flex items-center gap-2 pt-2">
        <div className="h-3.5 w-44 rounded bg-muted/60" />
      </div>
    </div>
  );
}

function SkeletonKeywords() {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft animate-pulse">
      <div className="h-5 w-44 rounded bg-muted/60 mb-4" />
      <div className="flex flex-wrap gap-2">
        <div className="h-7 w-20 rounded-lg bg-muted/60" />
        <div className="h-7 w-24 rounded-lg bg-muted/60" />
        <div className="h-7 w-16 rounded-lg bg-muted/60" />
        <div className="h-7 w-28 rounded-lg bg-muted/60" />
      </div>
    </div>
  );
}

function SkeletonReport() {
  return (
    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft space-y-4 animate-pulse">
      <div className="h-5 w-32 rounded bg-muted/60 mb-2" />
      <div className="h-7 w-full rounded-xl bg-muted/50 border border-border/30" />
      <div className="flex items-start gap-3 rounded-xl border border-border/20 bg-muted/20 px-4 py-2">
        <div className="h-4 w-4 rounded-full bg-muted/60 mt-0.5 shrink-0" />
        <div className="flex-1 h-4 rounded bg-muted/60" />
      </div>
      <div className="h-3.5 w-48 rounded bg-muted/50" />
    </div>
  );
}

function SkeletonPreviewPane() {
  return (
    <div className="w-full max-w-[450px] mx-auto aspect-[1/1.414] rounded-sm bg-muted/20 dark:bg-zinc-800 shadow-md border border-border/50 flex flex-col items-center justify-center gap-3 animate-pulse">
      <Loader2 size={28} className="text-muted-foreground/30 animate-spin" />
      <span className="text-[10px] font-semibold text-muted-foreground/40">Carregando preview...</span>
    </div>
  );
}

// Framer Motion reveal variants
const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' as const },
  },
};

export default function ResultFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, i18n } = useTranslation();
  const support = useSupportChannel();
  const billingRegion = useBillingRegion();
  
  // Page Lifecycle Status
  const [status, setStatus] = useState<ResultPageStatus>('loading');
  const [error, setError] = useState<ResultError | null>(null);
  const [revealedSections, setRevealedSections] = useState<RevealSection[]>([]);
  
  // Form/Generated Data State
  const [email, setEmail] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [resumeId, setResumeId] = useState<string | null>(null);

  const isMockJob = useMemo(() => {
    if (!jobDescription) return false;
    return MOCK_JOBS.some(
      (job) =>
        job.description.pt === jobDescription ||
        job.description.en === jobDescription ||
        job.description.es === jobDescription
    );
  }, [jobDescription]);
  const [previewData, setPreviewData] = useState<Record<string, unknown> | null>(null);
  const [originalData, setOriginalData] = useState<Record<string, unknown> | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalRawText, setOriginalRawText] = useState<string>('');
  const [analysisData, setAnalysisData] = useState<ResumeAnalysis | null>(null);
  const [publicEditToken, setPublicEditToken] = useState<string | null>(null);
  const [resumeAccess, setResumeAccess] = useState<ResumeAccess>(DEFAULT_PUBLIC_RESUME_ACCESS);
  const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');

  // Modals & Settings State
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isJobDescriptionModalOpen, setIsJobDescriptionModalOpen] = useState(false);

  // UI State
  const [restoredFromCache, setRestoredFromCache] = useState(false);
  const [mobileDetailsRevealed, setMobileDetailsRevealed] = useState(false);

  useBillingCatalog();

  // ── Checkout hook ────────────────────────────────────────────────────────────
  const checkout = useCheckout({
    email,
    resumeId,
    publicEditToken,
    language: i18n.language,
    analysisScore: analysisData?.alignmentScore ?? null,
    onSessionExpired: () => {
      setStatus('error');
      setError({ type: 'session_expired', message: 'canvas.sessionExpiredDesc' });
    },
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const loadingStartedAt = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const trackedFullEditorUnlockRef = useRef(false);

  const hasTrackedPaywallRef = useRef(false);
  useEffect(() => {
    if (status === 'complete' && resumeId && !hasTrackedPaywallRef.current) {
      trackEvent('paywall_viewed', {
        resumeId,
        atsScore: analysisData?.alignmentScore ?? null,
      });
      trackEvent('view_offer_pdf_990', {
        resumeId,
        atsScore: analysisData?.alignmentScore ?? null,
      });
      hasTrackedPaywallRef.current = true;
    }
  }, [status, resumeId, analysisData]);

  useEffect(() => {
    if (status !== 'complete' || mobileDetailsRevealed) return;
    if (typeof window === 'undefined' || window.innerWidth >= 1024) return;

    const revealOnWheel = (event: WheelEvent) => {
      if (event.deltaY > 8) setMobileDetailsRevealed(true);
    };
    const handleTouchStart = (event: TouchEvent) => {
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    };
    const revealOnTouchMove = (event: TouchEvent) => {
      const startY = touchStartYRef.current;
      const currentY = event.touches[0]?.clientY;
      if (startY !== null && currentY !== undefined && startY - currentY > 16) {
        setMobileDetailsRevealed(true);
      }
    };

    window.addEventListener('wheel', revealOnWheel, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', revealOnTouchMove, { passive: true });

    return () => {
      window.removeEventListener('wheel', revealOnWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', revealOnTouchMove);
    };
  }, [status, mobileDetailsRevealed]);

  // Track elapsed loading time for UX ("taking longer" message)
  const [loadingElapsedSeconds, setLoadingElapsedSeconds] = useState(0);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Stagger reveal animation sequence
  const startRevealSequence = () => {
    setStatus('revealing');
    setRevealedSections([]);

    REVEAL_ORDER.forEach((section, index) => {
      setTimeout(() => {
        setRevealedSections((prev) => [...prev, section]);
        if (index === REVEAL_ORDER.length - 1) {
          setStatus('complete');
        }
      }, index * 300); // 300ms delay between sections
    });
  };

  // Dispatch Generate API call
  const generateResume = async (payload: InputPayload) => {
    setStatus('loading');
    setError(null);

    // Start elapsed timer for loading UX
    loadingStartedAt.current = Date.now();
    setLoadingElapsedSeconds(0);
    if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    elapsedTimerRef.current = setInterval(() => {
      if (loadingStartedAt.current) {
        setLoadingElapsedSeconds(Math.floor((Date.now() - loadingStartedAt.current) / 1000));
      }
    }, 1000);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timeoutId = setTimeout(() => {
      controller.abort();
      setStatus('error');
      setError({
        type: 'timeout',
        message: 'canvas.errorTimeout',
      });
    }, 120000); // 120s timeout

    trackEvent('cv_optimization_started', {
      sourceMode: payload.fileBase64 ? 'file' : 'rawText',
      language: payload.targetLanguage,
      template: payload.selectedTemplate,
      jobDescriptionLength: payload.jobDescription.length,
    });

    try {
      const formData = new FormData();
      if (payload.fileBase64 && payload.fileName && payload.fileMimeType) {
        const fileObj = base64ToFile(payload.fileBase64, payload.fileName, payload.fileMimeType);
        formData.append('file', fileObj);
      }
      if (payload.rawText.trim()) {
        formData.append('rawText', payload.rawText);
      }
      formData.append('email', payload.email);
      formData.append('jobDescription', payload.jobDescription);
      formData.append('targetLanguage', payload.targetLanguage);
      formData.append('selectedTemplate', payload.selectedTemplate);
      formData.append('consentGiven', 'true');
      if (payload.extractionId && payload.extractionToken) {
        formData.append('extractionId', payload.extractionId);
        formData.append('extractionToken', payload.extractionToken);
      }
      const attribution = getAttributionSnapshot();
      if (attribution.firstTouch || attribution.lastTouch) {
        formData.append('attribution', JSON.stringify(attribution));
      }

      const { data } = await api.post<PublicGenerateResponse>('/resumes/public/generate', formData, {
        signal: controller.signal,
      });

      // Populate local states
      setEmail(payload.email);
      setJobDescription(payload.jobDescription);
      setResumeId(data.resumeId);
      setPreviewData(data.previewData);
      setOriginalData(data.originalData ?? null);
      setAnalysisData(data.analysis ?? null);
      setPublicEditToken(data.publicEditToken ?? null);
      setResumeAccess(data.access ?? DEFAULT_PUBLIC_RESUME_ACCESS);
      setTargetLanguage(payload.targetLanguage);
      setSelectedTemplate(payload.selectedTemplate);

      trackEvent('cv_optimization_success', {
        resumeId: data.resumeId,
        atsScore: data.analysis?.alignmentScore ?? null,
      });

      // Identify the user now that we have a confirmed email + shadow profile id
      identifyUser(payload.email);

      // Persist state to localStorage for subsequent page refreshes (24h TTL)
      try {
        const stateToSave: CanvasPersistedState = {
          email: payload.email,
          resumeId: data.resumeId,
          publicEditToken: data.publicEditToken ?? '',
          previewData: data.previewData,
          originalData: data.originalData,
          analysisData: data.analysis ?? null,
          selectedTemplate: payload.selectedTemplate,
          targetLanguage: payload.targetLanguage,
          jobDescription: payload.jobDescription,
          access: data.access ?? DEFAULT_PUBLIC_RESUME_ACCESS,
          savedAt: Date.now(),
        };
        localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(stateToSave));
      } catch (e) {
        console.error('Failed to save canvas state to localStorage', e);
      }

      // Success cleanup of input payload
      clearInputPayload();
      clearDraftExtractionState();

      // Trigger animation sequence
      startRevealSequence();

    } catch (err) {
      if (controller.signal.aborted) return;

      const errorObj = err as { response?: { status?: number; data?: { message?: string } }; message?: string };
      const originalMessage = errorObj.response?.data?.message || errorObj.message || '';
      let friendlyMessage = 'canvas.errorGeneric';
      let errorType: ResultError['type'] = 'generic';

      if (
        errorObj.response?.status === 429 ||
        originalMessage.includes('ThrottlerException') ||
        originalMessage.toLowerCase().includes('too many requests')
      ) {
        friendlyMessage = 'canvas.errorThrottle';
        errorType = 'throttle';
      } else if (originalMessage) {
        friendlyMessage = originalMessage;
      }

      setStatus('error');
      setError({
        type: errorType,
        message: friendlyMessage,
      });

      trackEvent('cv_optimization_failed', {
        errorMessage: friendlyMessage,
        statusCode: errorObj.response?.status ?? null,
      });
    } finally {
      clearTimeout(timeoutId);
      if (elapsedTimerRef.current) {
        clearInterval(elapsedTimerRef.current);
        elapsedTimerRef.current = null;
      }
    }
  };

  // Dispatch Recovery Session API Call
  const recoverSession = async (urlResumeId: string, urlToken: string) => {
    setStatus('recovering');
    setError(null);

    try {
      const { data } = await api.get<{
        resumeId: string;
        candidateId: string;
        email: string;
        previewData: Record<string, unknown>;
        originalData?: Record<string, unknown>;
        analysis: ResumeAnalysis | null;
        jobDescription?: string;
        targetLanguage?: 'pt' | 'en' | 'es';
        access?: ResumeAccess;
      }>(`/resumes/public/${urlResumeId}`, {
        headers: {
          'x-resume-edit-token': urlToken,
        },
      });

      setEmail(data.email);
      setResumeId(data.resumeId);
      setPublicEditToken(urlToken);
      setPreviewData(data.previewData);
      setOriginalData(data.originalData ?? null);
      setAnalysisData(data.analysis ?? null);
      setResumeAccess(data.access ?? DEFAULT_PUBLIC_RESUME_ACCESS);
      if (data.jobDescription) setJobDescription(data.jobDescription);
      if (data.targetLanguage) setTargetLanguage(data.targetLanguage);
      if (data.previewData?.template_key && typeof data.previewData.template_key === 'string') {
        setSelectedTemplate(data.previewData.template_key);
      }

      // Persist successfully recovered data to Canvas_State (24h TTL)
      try {
        const stateToSave: CanvasPersistedState = {
          email: data.email,
          resumeId: data.resumeId,
          publicEditToken: urlToken,
          previewData: data.previewData,
          originalData: data.originalData,
          analysisData: data.analysis ?? null,
          selectedTemplate: (data.previewData?.template_key as string) || 'harvard',
          targetLanguage: data.targetLanguage || 'pt',
          jobDescription: data.jobDescription || '',
          access: data.access ?? DEFAULT_PUBLIC_RESUME_ACCESS,
          savedAt: Date.now(),
        };
        localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(stateToSave));
      } catch (e) {
        console.error('Failed to save recovered state to localStorage', e);
      }

      setRestoredFromCache(true);

      // Remove query parameters from address bar to normalize URL
      const cleanQuery = new URLSearchParams(window.location.search);
      cleanQuery.delete('resumeId');
      cleanQuery.delete('token');
      router.replace(window.location.pathname + (cleanQuery.toString() ? '?' + cleanQuery.toString() : ''), { scroll: false });

      // Start reveal sequence
      startRevealSequence();

    } catch (err) {
      console.error('Failed to load recovery session', err);
      const errorObj = err as { response?: { status?: number } };
      if (errorObj.response?.status === 410 || errorObj.response?.status === 401 || errorObj.response?.status === 403) {
        setStatus('error');
        setError({
          type: 'session_expired',
          message: 'canvas.sessionExpiredDesc',
        });
        
        // Auto redirect to canvas after 3 seconds
        setTimeout(() => {
          router.replace('/canvas');
        }, 3000);
      } else {
        setStatus('error');
        setError({
          type: 'generic',
          message: 'canvas.errorLoadRecovery',
        });
      }
    }
  };

  // Mount Lifecycle hooks
  useEffect(() => {
    const urlResumeId = searchParams.get('resumeId');
    const urlToken = searchParams.get('token');

    // Restore pending checkout orderId via hook
    checkout.initPendingOrder();

    if (urlResumeId && urlToken) {
      void recoverSession(urlResumeId, urlToken);
    } else {
      // First try to restore an active session from local cache
      try {
        const cached = localStorage.getItem(CANVAS_STATE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as CanvasPersistedState;
          if (parsed.savedAt && Date.now() - parsed.savedAt <= CANVAS_STATE_TTL_MS) {
            setEmail(parsed.email);
            setJobDescription(parsed.jobDescription || '');
            setResumeId(parsed.resumeId);
            setPreviewData(parsed.previewData);
            setOriginalData(parsed.originalData ?? null);
            setAnalysisData(parsed.analysisData);
            setPublicEditToken(parsed.publicEditToken);
            setResumeAccess(DEFAULT_PUBLIC_RESUME_ACCESS);
            setTargetLanguage(parsed.targetLanguage || 'pt');
            setSelectedTemplate(parsed.selectedTemplate || 'harvard');
            setRestoredFromCache(true);
            setStatus('complete');
            setRevealedSections([...REVEAL_ORDER]);
            void refreshResumeAccess(parsed.resumeId, parsed.publicEditToken);
            return;
          }
        }
      } catch (e) {
        console.error('Failed to parse cached canvas state', e);
      }

      const payload = readInputPayload();
      if (!payload) {
        // Guard check: redirect to input form if no session found
        router.replace('/canvas');
        return;
      }
      void generateResume(payload);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load original resume file and raw text draft for the edit preview comparison
  useEffect(() => {
    if (typeof window !== 'undefined') {
      void loadDraftFile().then((file) => {
        if (file) setOriginalFile(file);
      });
      const draft = loadCanvasFormDraft();
      if (draft?.rawText) {
        setOriginalRawText(draft.rawText);
      }
    }
  }, []);

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (elapsedTimerRef.current !== null) {
        clearInterval(elapsedTimerRef.current);
      }
    };
  }, []);

  const handleCompleteCheckout = () => {
    if (checkout.isProcessing) return;
    void checkout.startCheckout('COMPLETE');
  };

  const handlePdfOnlyCheckout = () => {
    if (checkout.isProcessing) return;
    void checkout.startCheckout('PDF_ONLY');
  };

  const refreshResumeAccess = async (targetResumeId = resumeId, targetToken = publicEditToken) => {
    if (!targetResumeId || !targetToken) return DEFAULT_PUBLIC_RESUME_ACCESS;
    try {
      const access = await resumesService.getPublicAccess(targetResumeId, targetToken);
      setResumeAccess(access);
      if (access.canEditFull && !trackedFullEditorUnlockRef.current) {
        trackedFullEditorUnlockRef.current = true;
        trackEvent('full_editor_unlocked', {
          resumeId: targetResumeId,
          offerCode: 'COMPLETE',
          billingRegion,
          atsScore: analysisData?.alignmentScore ?? null,
        });
      }
      return access;
    } catch (err) {
      console.error('Failed to refresh public resume access', err);
      setResumeAccess(DEFAULT_PUBLIC_RESUME_ACCESS);
      return DEFAULT_PUBLIC_RESUME_ACCESS;
    }
  };

  const handleLockedCompleteFeature = (origin: string, extra?: Record<string, unknown>) => {
    if (checkout.isProcessing) return;
    trackEvent(
      origin.startsWith('template_') ? 'template_locked_clicked' : 'editor_locked_tab_clicked',
      {
        resumeId,
        offerCode: 'COMPLETE',
        billingRegion,
        price: completePriceLabel,
        origin,
        atsScore: analysisData?.alignmentScore ?? null,
        ...extra,
      },
    );
    void checkout.startCheckout('COMPLETE');
  };

  // Discard local session and start over
  const handleStartOver = () => {
    localStorage.removeItem(CANVAS_STATE_KEY);
    checkout.dismissPendingOrder();
    clearInputPayload();
    router.push('/canvas');
  };

  const withTemplateKey = (data: Record<string, unknown>) => ({
    ...data,
    template_key:
      typeof data.template_key === 'string' && data.template_key.trim().length > 0
        ? data.template_key
        : selectedTemplate,
  });

  const saveResumeEdit = async (updatedData: Record<string, unknown>) => {
    const normalizedData = withTemplateKey(updatedData);
    const dataToPersist = resumeAccess.canEditFull
      ? normalizedData
      : pickBasicResumeEditData(normalizedData);
    const nextPreviewData = resumeAccess.canEditFull
      ? normalizedData
      : {
        ...(previewData ?? {}),
        ...dataToPersist,
        template_key: selectedTemplate,
      };

    setPreviewData(nextPreviewData);
    if (resumeId && publicEditToken) {
      try {
        await api.patch(
          `/resumes/public/${resumeId}`,
          { data: dataToPersist },
          { headers: { 'x-resume-edit-token': publicEditToken } },
        );
        if (!resumeAccess.canEditFull) {
          trackEvent('basic_resume_edit_saved', {
            resumeId,
            offerCode: resumeAccess.offerCode,
            billingRegion,
            atsScore: analysisData?.alignmentScore ?? null,
          });
        }
        const saved = localStorage.getItem(CANVAS_STATE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          parsed.previewData = nextPreviewData;
          parsed.access = resumeAccess;
          localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
        }
      } catch (err) {
        console.error('Failed to save edited resume publicly:', err);
        const errorObj = err as { response?: { status?: number } };
        if (errorObj.response?.status === 401 || errorObj.response?.status === 403) {
          localStorage.removeItem(CANVAS_STATE_KEY);
          setStatus('error');
          setError({
            type: 'session_expired',
            message: 'canvas.sessionExpiredDesc',
          });
        } else {
          alert(t('canvas.errorSaveServer'));
        }
      }
    }
  };

  const handleTemplateAttempt = async (template: string) => {
    if (template === selectedTemplate) return true;
    const access = await refreshResumeAccess();
    if (access.canChangeTemplate) return true;

    handleLockedCompleteFeature('template_locked', { template });
    return false;
  };

  useEffect(() => {
    if (status !== 'complete' || !resumeId || !publicEditToken) return;
    void refreshResumeAccess(resumeId, publicEditToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, resumeId, publicEditToken]);

  const extractKeywords = (data: Record<string, unknown> | null): string[] => {
    const rawSkills = Array.isArray(data?.skills) ? data.skills : [];
    return rawSkills.flatMap((group) => {
      if (typeof group === 'string') {
        return [group];
      }
      if (typeof group === 'object' && group !== null) {
        const record = group as Record<string, unknown>;
        if (Array.isArray(record.items)) {
          return record.items.filter((item): item is string => typeof item === 'string');
        }
        if (typeof record.name === 'string') {
          return [record.name];
        }
      }
      return [];
    });
  };

  if (status === 'loading' || status === 'recovering') {
    return (
      <div className="flex flex-col gap-6 lg:grid lg:min-h-0 lg:grid-cols-[48%_1fr] lg:gap-8 xl:grid-cols-[46%_1fr] xl:gap-10">

        <div className="hidden lg:flex flex-col gap-6 relative overflow-hidden">

          <motion.div
            className="absolute top-0 bottom-0 w-24 pointer-events-none z-10"
            style={{
              background: 'linear-gradient(to right, transparent, rgba(var(--brand-rgb, 180,140,60), 0.06), transparent)',
            }}
            initial={{ left: '-15%' }}
            animate={{ left: '115%' }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
          />

          <div className="mb-5 space-y-1">
            <motion.h1
              className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground"
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              suppressHydrationWarning
            >
              {t('generating.loadingTitle')}
            </motion.h1>
            <motion.p
              className="text-base font-medium text-muted-foreground"
              animate={{ opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              suppressHydrationWarning
            >
              {t('generating.loadingSubtitle')}
            </motion.p>
          </div>

          <div className="rounded-2xl border border-border/50 bg-surface/70 p-4 shadow-soft animate-pulse">
            <div className="h-4 w-32 rounded bg-muted/80 mb-3" />
            <div className="flex items-baseline gap-3 mb-3">
              <div className="h-10 w-20 rounded bg-muted/80" />
              <div className="h-4 w-40 rounded bg-muted/70" />
            </div>
            <div className="h-2 w-full rounded-full bg-muted/60 mb-4" />
            <div className="h-12 w-full rounded-xl bg-muted/75" />
          </div>

          <div className="rounded-2xl border border-border/50 bg-surface/70 p-4 shadow-soft space-y-4 animate-pulse">
            <div className="h-5 w-40 rounded bg-muted/80 mb-2" />
            <div className="flex items-start gap-3">
              <div className="h-4 w-4 rounded-full bg-muted/80 mt-0.5 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 rounded bg-muted/80" />
                <div className="h-3 w-5/6 rounded bg-muted/70" />
              </div>
            </div>
            <div className="h-3.5 w-44 rounded bg-muted/60" />
          </div>

          <div className="rounded-2xl border border-border/50 bg-surface/70 p-4 shadow-soft animate-pulse">
            <div className="h-5 w-44 rounded bg-muted/80 mb-4" />
            <div className="flex flex-wrap gap-2">
              <div className="h-7 w-20 rounded-lg bg-muted/75" />
              <div className="h-7 w-24 rounded-lg bg-muted/75" />
              <div className="h-7 w-16 rounded-lg bg-muted/75" />
              <div className="h-7 w-28 rounded-lg bg-muted/65" />
            </div>
          </div>

          <div className="rounded-2xl border border-border/50 bg-surface/70 p-4 shadow-soft space-y-4 animate-pulse">
            <div className="h-5 w-32 rounded bg-muted/80 mb-2" />
            <div className="h-7 w-full rounded-xl bg-muted/50 border border-border/30" />
            <div className="flex items-start gap-3 rounded-xl border border-border/20 bg-muted/20 px-4 py-2">
              <div className="h-4 w-4 rounded-full bg-muted/80 mt-0.5 shrink-0" />
              <div className="flex-1 h-4 rounded bg-muted/75" />
            </div>
            <div className="h-3.5 w-48 rounded bg-muted/60" />
          </div>
        </div>


        <div className="w-full lg:sticky lg:top-4 lg:self-start">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          >
            <GeneratingSteps
              elapsedSeconds={loadingElapsedSeconds}
            />
          </motion.div>
        </div>
      </div>
    );
  }

  if (status === 'error' && error) {
    return (
      <div className="max-w-xl mx-auto py-12 px-6 text-center space-y-6 rounded-3xl border border-border/40 bg-surface/50 p-8 shadow-soft">
        <AlertCircle className="mx-auto h-16 w-16 text-destructive animate-pulse" />
        <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
          {error.type === 'session_expired' ? t('canvas.sessionExpired') : t('canvas.errorGenericTitle')}
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t(error.message)}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Button
            variant="brand"
            className="h-12 px-6 font-bold cursor-pointer"
            onClick={() => {
              if (error.type === 'session_expired') {
                handleStartOver();
              } else {
                router.push('/canvas');
              }
            }}
          >
            {t('canvas.backToForm')}
          </Button>
          {error.type === 'timeout' && (
            <a
              href={support.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-12 px-6 rounded-md bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              {t('canvas.helpBtn', { defaultValue: 'Ajuda' })} {support.label}
            </a>
          )}
        </div>
      </div>
    );
  }

  const scoreRevealed = revealedSections.includes('score');
  const improvementsRevealed = revealedSections.includes('improvements');
  const keywordsRevealed = revealedSections.includes('keywords');
  const previewRevealed = revealedSections.includes('preview');
  const mobileDetailsClassName = mobileDetailsRevealed ? '' : 'hidden lg:block';
  const pdfOnlyPriceLabel = formatOfferPrice('PDF_ONLY', billingRegion, i18n.language);
  const completePriceLabel = formatOfferPrice('COMPLETE', billingRegion, i18n.language);

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[42%_minmax(0,1fr)] lg:items-start lg:gap-8 xl:grid-cols-[45%_minmax(0,1fr)] xl:gap-10" ref={resultsTopRef}>
      {/* Left Column: ATS Analytics & Actions */}
      <div className="contents lg:order-none lg:col-start-1 lg:row-start-1 lg:flex lg:flex-col lg:gap-6">
        
        {/* Session Recovery Banner */}
        {restoredFromCache && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-green-500/20 bg-green-500/5 p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-green-500 shrink-0" />
              <span className="text-xs text-green-700 dark:text-green-400">
                {analysisData?.alignmentScore ? (
                  <>
                    <Trans
                      i18nKey="canvas.alreadyHadScore"
                      values={{ score: analysisData.alignmentScore }}
                      components={[
                        <span className="font-semibold text-green-800 dark:text-green-300" key="0" />
                      ]}
                    />{' '}
                    <button
                      type="button"
                      onClick={handleCompleteCheckout}
                      className="font-bold underline hover:text-green-800 dark:hover:text-green-300 transition-colors ml-1"
                    >
                      {t('canvas.continueWhereLeft')} &rarr;
                    </button>
                  </>
                ) : (
                  <>
                    {t('canvas.resumeRecovered')} · <span className="font-medium">{t('canvas.dataSavedAuto')}</span>
                  </>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={handleStartOver}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors shrink-0 underline underline-offset-2"
            >
              {t('canvas.generateNew')}
            </button>
          </div>
        )}

        {/* Card 1: Score & CTA */}
        <AnimatePresence mode="wait">
          {!scoreRevealed ? (
            <motion.div key="skeleton-score" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SkeletonScore />
            </motion.div>
          ) : (
            <motion.div
              key="real-score"
              variants={sectionVariants}
              initial="hidden"
              animate="visible"
              className="relative rounded-2xl border border-border/40 bg-surface/50 p-6 shadow-soft space-y-4"
            >
              {isMockJob && (
                <div className="absolute top-4 right-4 inline-flex items-center rounded-full bg-blue-500/10 dark:bg-blue-400/10 px-2 py-0.5 text-[9px] font-semibold text-blue-600 dark:text-blue-400 border border-blue-500/20 dark:border-blue-400/20">
                  <span>{t('canvas.mockAnalysisBadge')}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground" suppressHydrationWarning>
                  {t('canvas.resultMainTitle')}
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium" suppressHydrationWarning>
                  {analysisData?.resultSummary?.trim()
                    ? analysisData.resultSummary
                    : t('canvas.resultStaticSummary')}
                </p>
              </div>

              <div className="border-t border-border/40 pt-4 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground/70" suppressHydrationWarning>{t('canvas.compatibility')}</h3>
                <div className="space-y-1">
                  <div className="flex items-baseline gap-0.5">
                    <span className="text-4xl font-extrabold tracking-tighter text-foreground">
                      {analysisData?.alignmentScore}
                    </span>
                    <span className="text-sm font-bold text-muted-foreground/70">/100</span>
                  </div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    {analysisData && analysisData.alignmentScore >= 75
                      ? t('canvas.strongForJob')
                      : analysisData && analysisData.alignmentScore >= 50
                        ? t('canvas.goodFit')
                        : t('canvas.needsAdjustments')}
                  </p>
                </div>
                <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${analysisData?.alignmentScore}%` }}
                  />
                </div>
              </div>

              {status === 'complete' && (
                <div className="space-y-3 border-t border-border/40 pt-4">
                  <p className="text-sm font-medium leading-relaxed text-muted-foreground">
                    {t('canvas.directCheckoutIntro')}
                  </p>
                  <Button
                    variant="brand"
                    size="lg"
                    className="w-full h-12 text-sm font-bold shadow-lg transition-all duration-300 shadow-brand/25 hover:shadow-brand/40 hover:scale-[1.01]"
                    onClick={handleCompleteCheckout}
                    disabled={checkout.isProcessing}
                    id="checkout-btn"
                  >
                    {checkout.isProcessing ? (
                      <Loader2 size={16} className="mr-2 shrink-0 animate-spin" />
                    ) : (
                      <FileText size={16} className="mr-2 shrink-0" />
                    )}
                    {checkout.isProcessing
                      ? t('canvas.preparingPayment')
                      : t('canvas.unlockCompleteResumePrice', { price: completePriceLabel })}
                  </Button>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePdfOnlyCheckout}
                        disabled={checkout.isProcessing}
                        className="text-xs font-semibold text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-60"
                      >
                        {t('canvas.pdfOnlyDownsellCta', { price: pdfOnlyPriceLabel })}
                      </button>
                      {!checkout.showCouponInput && (
                        <button
                          type="button"
                          onClick={() => checkout.setShowCouponInput(true)}
                          disabled={checkout.isProcessing}
                          className="shrink-0 text-muted-foreground/30 transition-colors hover:text-muted-foreground/60 disabled:pointer-events-none disabled:opacity-30"
                          title={t('canvas.hasCoupon')}
                          aria-label={t('canvas.hasCoupon')}
                        >
                          <Tag className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted-foreground/80">
                      {t('canvas.pdfOnlyDownsellDisclaimer')}
                    </p>
                    {checkout.showCouponInput && (
                      <div className="space-y-2">
                        <Input
                          value={checkout.couponCode}
                          onChange={(event) => {
                            checkout.setCouponCode(event.target.value.toUpperCase());
                            checkout.clearCouponError();
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') handleCompleteCheckout();
                          }}
                          placeholder={t('canvas.couponPlaceholder')}
                          className="h-10 text-sm font-bold uppercase tracking-wider"
                          aria-label={t('canvas.couponPlaceholder')}
                        />
                        {checkout.couponError && (
                          <p role="alert" className="text-sm font-semibold text-destructive">
                            {checkout.couponError}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => checkout.setShowCouponInput(false)}
                          className="text-xs text-muted-foreground/70 transition-colors hover:text-muted-foreground"
                        >
                          {t('canvas.removeCoupon')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* "Role ou clique para ver mais" — fora do card, só mobile */}
        {status === 'complete' && !mobileDetailsRevealed && (
          <div className="flex justify-center lg:hidden">
            <button
              type="button"
              onClick={() => {
                setMobileDetailsRevealed(true);
                setTimeout(() => {
                  document.getElementById('improvements-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
              }}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground/50 transition-colors hover:text-muted-foreground/80"
            >
              <span>{t('canvas.scrollForMore')}</span>
              <ArrowDown className="h-3 w-3 shrink-0" />
            </button>
          </div>
        )}
        <>
            {/* Card 2: Improvements */}
            <div id="improvements-section" className={`order-3 lg:order-none ${mobileDetailsClassName}`}>
              <AnimatePresence mode="wait">
                {!improvementsRevealed ? (
                  <motion.div key="skeleton-improvements" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <SkeletonImprovements />
                  </motion.div>
                ) : (
                  <motion.div
                    key="real-improvements"
                    variants={sectionVariants}
                    initial="hidden"
                    animate="visible"
                    className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft transition-all duration-200 hover:border-brand/20 hover:bg-brand/[0.03]"
                  >
                    <h3 className="text-base font-medium tracking-tight text-foreground mb-3 flex items-center gap-2">
                      <TrendingUp size={16} className="text-brand shrink-0" />
                      {t('canvas.whatImproved')}
                    </h3>
                    <div className="space-y-4">
                      {analysisData?.improvements.slice(0, 3).map((improvement, index) => {
                        const isLocked = !resumeAccess.canViewFullReport;
                        return (
                          <div key={index} className={index > 0 ? "border-t border-border/10 pt-3" : ""}>
                            <button
                              type="button"
	                              className={
	                                "group flex w-full items-start justify-between gap-3 text-left transition-colors" +
	                                (isLocked ? " cursor-pointer select-none" : "")
	                              }
                              onClick={isLocked ? () => handleLockedCompleteFeature('improvement_locked', { section: improvement.title }) : undefined}
                              disabled={!isLocked || checkout.isProcessing}
                              aria-disabled={!isLocked || checkout.isProcessing}
                            >
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                              {isLocked ? (
                                <Lock size={14} className="text-muted-foreground/60 shrink-0 mt-0.5 transition-colors group-hover:text-brand/70" />
                              ) : (
                                <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className={"text-sm font-semibold text-foreground transition-colors" + (isLocked ? " group-hover:text-brand/70" : "")}>
                                  {t(improvement.title, { defaultValue: improvement.title, keySeparator: false, nsSeparator: false })}
                                </p>
                                {isLocked ? (
                                  <div className="mt-1 flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground/70 transition-colors group-hover:text-brand/70">
                                    <Lock size={10} className="shrink-0" />
                                    <span>{t('canvas.unlockToSeeDetails')}</span>
                                  </div>
                                ) : (
                                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                                    {t(improvement.description, { defaultValue: improvement.description, keySeparator: false, nsSeparator: false })}
                                  </p>
                                )}
                              </div>
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Card 3: Keywords */}
            <div className={`order-3 lg:order-none ${mobileDetailsClassName}`}>
              <AnimatePresence mode="wait">
                {!keywordsRevealed ? (
                  <motion.div key="skeleton-keywords" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <SkeletonKeywords />
                  </motion.div>
                ) : (
                  <motion.div
                    key="real-keywords"
                    variants={sectionVariants}
                    initial="hidden"
                    animate="visible"
                    className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft transition-all duration-200 hover:border-brand/20 hover:bg-brand/[0.03]"
                  >
                  <h3 className="text-base font-medium tracking-tight text-foreground mb-3">{t('canvas.keywordsIncorporated')}</h3>
                  {(() => {
                    const allKeywords = extractKeywords(previewData);
                    const visibleKeywords = allKeywords.slice(0, 3);
                    const remainingCount = Math.max(0, allKeywords.length - 3);

                    if (visibleKeywords.length === 0) return <p className="text-xs text-muted-foreground">{t('canvas.noKeywordsFound')}</p>;

                    const isKeywordsLocked = !resumeAccess.canViewFullReport;
                    const content = (
                      <div className="space-y-3">
                        <div className="flex flex-wrap gap-2">
                          {visibleKeywords.map((kw, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center rounded-lg border border-border bg-muted/50 px-3 py-1 text-xs font-semibold text-foreground"
                            >
                              {kw}
                            </span>
                          ))}
                          {remainingCount > 0 && (
                            <span 
                              className="inline-flex items-center gap-1.5 rounded-lg bg-surface-hover/50 px-3 py-1 text-[11px] font-medium text-muted-foreground/70 border border-transparent transition-colors group-hover:text-brand/70"
                            >
                              {isKeywordsLocked && <Lock size={10} className="shrink-0" />}
                              {t('canvas.blockedKeywords', { count: remainingCount })}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground transition-colors group-hover:text-brand/70">
                          {t('canvas.keywordsInReport', { count: allKeywords.length })}
                        </p>
                      </div>
                    );

                    if (!isKeywordsLocked) return content;

                    return (
	                      <button
	                        type="button"
	                        className="group w-full text-left disabled:cursor-wait"
	                        onClick={() => handleLockedCompleteFeature('keywords_locked', { blockedKeywords: remainingCount })}
                        disabled={checkout.isProcessing}
                      >
                        {content}
                      </button>
                    );
                  })()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Card 4: Full Report blocked */}
            <div className={`order-3 lg:order-none ${mobileDetailsClassName}`}>
              <AnimatePresence mode="wait">
                {!keywordsRevealed ? (
                  <motion.div key="skeleton-report" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <SkeletonReport />
                  </motion.div>
                ) : (
                  <motion.div
                    key="real-report"
                    variants={sectionVariants}
                    initial="hidden"
                    animate="visible"
                    className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft transition-all duration-200 hover:border-brand/20 hover:bg-brand/[0.03]"
                  >
                    <h3 className="text-base font-medium tracking-tight text-foreground mb-1 flex items-center gap-2">
                      <Lock size={15} className="text-muted-foreground/60 shrink-0" />
                      {t('canvas.fullReport')}
                    </h3>

                    <p className="text-xs text-muted-foreground/80 font-medium mb-3 leading-relaxed" suppressHydrationWarning>
                      {t('canvas.fullReportAuxiliary')}
                    </p>

                    {analysisData && (() => {
                      const strengths = analysisData.strengths ?? [];
                      const attentionPoints = analysisData.attentionPoints ?? [];
                      const recommendations = analysisData.recommendations ?? [];
                      const hiddenKeywords = Math.max(0, extractKeywords(previewData).length - 3);
                      const totalBlockedCount = Math.max(0, strengths.length - 1)
                        + attentionPoints.length
                        + recommendations.length;

                      return (
                        <>
                          <div className="mb-3 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-700 dark:text-amber-400">
                            {t('canvas.blockedReport', { count: totalBlockedCount })}
                          </div>

                          {strengths.length > 0 && (
                            <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-green-500/15 bg-green-500/5 px-4 py-2">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-foreground leading-relaxed">{strengths[0]}</p>
                                </div>
                              </div>
                              <span className="bg-green-500/10 text-green-600 dark:text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 mt-0.5">
                                {t('canvas.visible', { defaultValue: 'VISIVEL' })}
                              </span>
                            </div>
                          )}

                          <div className="space-y-3 mt-4">
                            {[
                              {
                                show: strengths.length > 1,
                                text: t('canvas.blockedStrengths', { count: strengths.length - 1 }),
                              },
                              {
                                show: attentionPoints.length > 0,
                                text: t('canvas.blockedAttentionPoints', { count: attentionPoints.length }),
                              },
                              {
                                show: recommendations.length > 0,
                                text: t('canvas.blockedRecommendations', { count: recommendations.length }),
                              },
                              {
                                show: hiddenKeywords > 0,
                                text: t('canvas.blockedTerms', { count: hiddenKeywords }),
                              },
                            ].filter((row) => row.show).map((row, idx) => (
                              <div key={idx} className="border-t border-border/10 pt-3">
                                <button
                                  type="button"
                                  className="flex w-full items-center gap-2.5 text-left group"
                                  onClick={handleCompleteCheckout}
                                  disabled={checkout.isProcessing}
                                >
                                  <Lock size={12} className="text-muted-foreground/40 shrink-0 group-hover:text-brand/70 transition-colors" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-muted-foreground group-hover:text-brand/70 transition-colors">
                                      {row.text}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground/50 mt-0.5">
                                      {t('canvas.unlockToSeeDetails')}
                                    </p>
                                  </div>
                                  <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground/70 shrink-0 ml-auto">
                                    <Lock size={10} /> Pro
                                  </span>
                                </button>
                              </div>
                            ))}
                          </div>
                        </>
                      );
                    })()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

        </>
      </div>

      {/* Right Column: PDF Preview / Customizer */}
      <div id="preview-section" className={`order-2 w-full min-w-0 z-10 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start ${mobileDetailsClassName}`}>
        <AnimatePresence mode="wait">
          {!previewRevealed ? (
            <motion.div key="skeleton-preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <SkeletonPreviewPane />
            </motion.div>
          ) : (
            <motion.div
              key="real-preview"
              variants={sectionVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-3"
            >

              <div className="overflow-y-auto rounded-xl scrollbar-thin scrollbar-thumb-border/50 scrollbar-track-transparent lg:max-h-[calc(100vh-6rem)]">
                <ResumePreviewCanvas
                  resumeId={resumeId}
                  resumeData={previewData}
                  originalData={originalData}
                  originalFile={originalFile}
                  originalRawText={originalRawText}
                  selectedTemplate={selectedTemplate}
                  jobDescription={jobDescription}
                  isPublic
                  publicEditToken={publicEditToken}
                  onDownloadClick={handleCompleteCheckout}
                  access={resumeAccess}
                  completePriceLabel={completePriceLabel}
                  onLockedFeatureClick={(origin) => handleLockedCompleteFeature(origin)}
                  onEditorOpen={() => {
                    trackEvent('editor_preview_opened', {
                      resumeId,
                      offerCode: resumeAccess.offerCode,
                      billingRegion,
                      origin: 'resume_preview',
                      atsScore: analysisData?.alignmentScore ?? null,
                    });
                  }}
                  onTemplateAttempt={handleTemplateAttempt}
                  onTemplateChange={async (template) => {
                    if (template === selectedTemplate) return;
                    if (!resumeAccess.canChangeTemplate && template !== selectedTemplate) {
                      handleLockedCompleteFeature('template_locked', { template });
                      return;
                    }
                    setSelectedTemplate(template);
                    try {
                      const saved = localStorage.getItem(CANVAS_STATE_KEY);
                      if (saved) {
                        const parsed = JSON.parse(saved);
                        parsed.selectedTemplate = template;
                        if (previewData) {
                          parsed.previewData = { ...previewData, template_key: template };
                        }
                        localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
                      }
                    } catch (e) {
                      console.error(e);
                    }

                    if (previewData) {
                      const updatedData = { ...previewData, template_key: template };
                      setPreviewData(updatedData);

                      if (resumeId && publicEditToken) {
                        try {
                          await api.patch(
                            `/resumes/public/${resumeId}`,
                            { data: updatedData },
                            { headers: { 'x-resume-edit-token': publicEditToken } },
                          );
                        } catch (err) {
                          console.error('Failed to save selected template publicly:', err);
                          const errorObj = err as { response?: { status?: number } };
                          if (errorObj.response?.status === 401 || errorObj.response?.status === 403) {
                            localStorage.removeItem(CANVAS_STATE_KEY);
                            setStatus('error');
                            setError({
                              type: 'session_expired',
                              message: 'canvas.sessionExpiredDesc',
                            });
                          }
                        }
                      }
                    }
                  }}
                  onSaveEdit={saveResumeEdit}
                />
              </div>

              <div className="hidden lg:block mt-3 text-center select-none">
                <p className="text-xs font-semibold text-brand flex items-center justify-center gap-1.5">
                  <CheckCircle2 size={12} className="shrink-0" />
                  <span>
                    {t('canvas.alignedPercent', { score: analysisData?.alignmentScore ?? 90 })}
                  </span>
                </p>
	                <p className="mt-1 text-[10px] text-muted-foreground leading-relaxed">
	                  {t('canvas.completeCheckoutHelper')}
	                </p>
	                <Button
	                  type="button"
	                  variant="brand"
	                  size="sm"
	                  onClick={handleCompleteCheckout}
                    disabled={checkout.isProcessing}
	                  className="mt-3 h-9 px-4 text-xs font-bold shadow-sm shadow-brand/20"
	                >
	                  {t('canvas.unlockCompleteResumePrice', { price: completePriceLabel })}
	                </Button>
	              </div>

              <div className="hidden lg:flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60 pt-2.5">
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/50">
                  {billingRegion === 'US' ? (
                    <span>
                      {t('canvas.securePayment')}{' '}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/Powered by Stripe/Powered by Stripe - blurple.svg"
                        alt="Stripe"
                        className="inline h-5 w-auto object-contain align-middle"
                      />
                    </span>
                  ) : (
                    <>
                      <span>{t('canvas.securePayment')}</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/mercado-pago/SVGs/MP_RGB_HANDSHAKE_color_horizontal.svg"
                        alt="Mercado Pago"
                        className="h-8 w-auto object-contain opacity-95 shrink-0"
                      />
                    </>
                  )}
                </div>
                <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground/50">
                  {billingRegion === 'US' ? (
                    <>
                      <span>{t('canvas.creditCard')}</span>
                      <span className="opacity-60">·</span>
                      <span className="italic">{t('canvas.singlePayment')}</span>
                    </>
                  ) : (
                    <>
                      <span>{t('canvas.pix')}</span>
                      <span className="opacity-60">·</span>
                      <span>{t('canvas.creditCard')}</span>
                      <span className="opacity-60">·</span>
                      <span className="italic">{t('canvas.singlePayment')}</span>
                    </>
                  )}
                </div>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Checkout & Value badges (Mobile) */}
      {status === 'complete' && previewData && (
        <div className={`order-4 flex flex-col gap-4 lg:hidden ${mobileDetailsClassName}`}>
          <div className="text-center select-none">
            <p className="text-xs font-semibold text-brand flex items-center justify-center gap-1.5">
              <CheckCircle2 size={12} className="shrink-0" />
              <span>
                {t('canvas.alignedPercent', { score: analysisData?.alignmentScore ?? 90 })}
              </span>
            </p>
	            <p className="mt-1 text-[10px] text-muted-foreground leading-relaxed">
	              {t('canvas.completeCheckoutHelper')}
	            </p>
	            <Button
	              type="button"
	              variant="brand"
	              size="sm"
	              onClick={handleCompleteCheckout}
                disabled={checkout.isProcessing}
	              className="mt-3 h-9 px-4 text-xs font-bold shadow-sm shadow-brand/20"
	            >
	              {t('canvas.unlockCompleteResumePrice', { price: completePriceLabel })}
	            </Button>
	          </div>

          <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60">
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground/50">
              {billingRegion === 'US' ? (
                <span>
                  {t('canvas.securePayment')}{' '}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/Powered by Stripe/Powered by Stripe - blurple.svg"
                    alt="Stripe"
                    className="inline h-5 w-auto object-contain align-middle"
                  />
                </span>
              ) : (
                <>
                  <span>{t('canvas.securePayment')}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/mercado-pago/SVGs/MP_RGB_HANDSHAKE_color_horizontal.svg"
                    alt="Mercado Pago"
                    className="h-8 w-auto object-contain opacity-95 shrink-0"
                  />
                </>
              )}
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground/50">
              {billingRegion === 'US' ? (
                <>
                  <span>{t('canvas.creditCard')}</span>
                  <span className="opacity-60">·</span>
                  <span className="italic">{t('canvas.singlePayment')}</span>
                </>
              ) : (
                <>
                  <span>{t('canvas.pix')}</span>
                  <span className="opacity-60">·</span>
                  <span>{t('canvas.creditCard')}</span>
                  <span className="opacity-60">·</span>
                  <span className="italic">{t('canvas.singlePayment')}</span>
                </>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Settings Modals */}
      <TemplatePickerModal
        open={templatePickerOpen}
        onOpenChange={setTemplatePickerOpen}
        selectedTemplate={selectedTemplate}
        canChangeTemplate={resumeAccess.canChangeTemplate}
        onSelect={(template) => {
          if (template === selectedTemplate) {
            setTemplatePickerOpen(false);
            return;
          }
          if (!resumeAccess.canChangeTemplate && template !== selectedTemplate) {
            handleLockedCompleteFeature('template_locked', { template });
            return;
          }
          setSelectedTemplate(template);
          setTemplatePickerOpen(false);
          const previewEl = document.querySelector('[data-template-select-trigger]');
          if (previewEl) {
            (previewEl as HTMLElement).click();
          }
        }}
      />

      <LanguagePickerModal
        open={languagePickerOpen}
        onOpenChange={setLanguagePickerOpen}
        selectedLanguage={targetLanguage}
        onSelect={async (lang) => {
          if (!resumeAccess.canEditFull) {
            handleLockedCompleteFeature('editor_language');
            return;
          }
          setTargetLanguage(lang);
          setLanguagePickerOpen(false);
          if (resumeId && publicEditToken) {
            try {
              await api.patch(
                `/resumes/public/${resumeId}`,
                { targetLanguage: lang },
                { headers: { 'x-resume-edit-token': publicEditToken } },
              );
              const saved = localStorage.getItem(CANVAS_STATE_KEY);
              if (saved) {
                const parsed = JSON.parse(saved);
                parsed.targetLanguage = lang;
                localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
              }
            } catch (err) {
              console.error('Failed to update target language publicly:', err);
            }
          }
        }}
      />

      {isEditModalOpen && previewData && (
        <EditResumeModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          initialData={previewData}
          originalFile={originalFile}
          originalRawText={originalRawText}
          onSave={saveResumeEdit}
          access={resumeAccess}
          completePriceLabel={completePriceLabel}
          onLockedFeatureClick={(origin) => handleLockedCompleteFeature(origin)}
          title={t('canvas.reviewResume')}
          saveLabel={t('canvas.applyChanges')}
        />
      )}

      {/* Modal: Job Description Used */}
      {isJobDescriptionModalOpen && jobDescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-sm animate-in zoom-in-95 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{t('canvas.jobUsed')}</h2>
              <button
                type="button"
                onClick={() => setIsJobDescriptionModalOpen(false)}
                className="rounded-lg p-1.5 hover:bg-surface-hover transition-colors cursor-pointer"
                aria-label={t('canvas.close')}
              >
                <X size={18} className="text-muted-foreground" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto rounded-xl border border-border bg-surface p-4">
              <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">{jobDescription}</p>
            </div>
            <div className="mt-4">
              <Button
                variant="outline"
                className="w-full cursor-pointer"
                onClick={() => setIsJobDescriptionModalOpen(false)}
              >
                {t('canvas.close')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Order Banner */}
      {checkout.pendingOrderId && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg">
          <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 backdrop-blur-md px-4 py-3 shadow-xl">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
                {t('canvas.pendingOrder')}
              </p>
              <p className="text-xs text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                {t('canvas.pendingOrderDesc')}
              </p>
            </div>
            <a
              href={`/pedido/${checkout.pendingOrderId}`}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-2 text-xs font-bold text-white transition-colors shrink-0"
            >
              {t('canvas.viewOrder')}
              <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={checkout.dismissPendingOrder}
              className="rounded-lg p-1 text-amber-600/60 hover:text-amber-700 transition-colors shrink-0 cursor-pointer"
              aria-label="Dispensar"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
