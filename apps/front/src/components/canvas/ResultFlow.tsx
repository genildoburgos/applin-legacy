'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation, Trans } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertCircle, CheckCircle2, Lock, Loader2, FileText, 
  Ticket, X, ExternalLink, TrendingUp, ArrowDown
} from 'lucide-react';

import { api } from '@/lib/api';
import { billingService } from '@/services/billing.service';
import { trackEvent, identifyUser } from '@/lib/analytics';
import { getAttributionSnapshot, getLegacyUtmFields } from '@/lib/attribution';
import { useToastStore } from '@/store/toastStore';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { formatDynamicCurrency, formatOfferPrice } from '@/lib/billing';
import { useSupportChannel } from '@/hooks/useSupportChannel';
import { useBillingRegion } from '@/hooks/useBillingRegion';
import { isValidPersona } from '@/hooks/useCanvasPersona';


import { 
  InputPayload, ResultPageStatus, ResultError, 
  REVEAL_ORDER, RevealSection 
} from './resultTypes';
import { base64ToFile } from './fileEncoding';
import { 
  readInputPayload, clearInputPayload, clearDraftExtractionState,
  CANVAS_STATE_KEY 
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
  analysis?: ResumeAnalysis | null;
  publicEditToken?: string | null;
}

interface CanvasPersistedState {
  email: string;
  resumeId: string;
  publicEditToken: string;
  previewData: Record<string, unknown>;
  analysisData: ResumeAnalysis | null;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  jobDescription?: string;
  savedAt: number;
  selectedOfferCode?: 'COMPLETE' | 'PDF_ONLY' | 'PRO_INTERVIEW';
}

const PENDING_ORDER_KEY = 'applin_pending_order_id';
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
      <div className="h-7 w-full rounded-xl bg-muted/30 border border-border/20" />
      <div className="flex items-start gap-3 rounded-xl border border-border/10 bg-muted/10 px-4 py-2">
        <div className="h-4 w-4 rounded-full bg-muted/60 mt-0.5 shrink-0" />
        <div className="flex-1 h-4 rounded bg-muted/60" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-3.5 w-48 rounded bg-muted/60" />
      </div>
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
  const [analysisData, setAnalysisData] = useState<ResumeAnalysis | null>(null);
  const [publicEditToken, setPublicEditToken] = useState<string | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');

  // Modals & Settings State
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isJobDescriptionModalOpen, setIsJobDescriptionModalOpen] = useState(false);

  // Billing State
  const [isCheckoutProcessing, setIsCheckoutProcessing] = useState(false);
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [restoredFromCache, setRestoredFromCache] = useState(false);
  const [highlightCTA, setHighlightCTA] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [mobileDetailsRevealed, setMobileDetailsRevealed] = useState(false);
  const [selectedOfferCode, setSelectedOfferCode] = useState<'COMPLETE' | 'PDF_ONLY' | 'PRO_INTERVIEW'>('COMPLETE');
  
  const addToast = useToastStore((state) => state.addToast);
  useBillingCatalog();


  const abortControllerRef = useRef<AbortController | null>(null);
  const checkoutFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const loadingStartedAt = useRef<number | null>(null);
  const previewClickInProgressRef = useRef(false);
  const touchStartYRef = useRef<number | null>(null);

  const getResultAnalyticsParams = () => {
    const queryPersona = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('para') || undefined : undefined;
    const validPersona = queryPersona && isValidPersona(queryPersona) ? queryPersona : undefined;
    const deviceType = typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop';
    return {
      step: 'result' as const,
      locale: i18n.language.startsWith('en') ? 'en' : i18n.language.startsWith('es') ? 'es' : 'pt',
      ...(validPersona ? { persona: validPersona } : {}),
      device_type: deviceType,
    };
  };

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
      setAnalysisData(data.analysis ?? null);
      setPublicEditToken(data.publicEditToken ?? null);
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
          analysisData: data.analysis ?? null,
          selectedTemplate: payload.selectedTemplate,
          targetLanguage: payload.targetLanguage,
          jobDescription: payload.jobDescription,
          savedAt: Date.now(),
          selectedOfferCode: 'COMPLETE',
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
        analysis: ResumeAnalysis | null;
        jobDescription?: string;
        targetLanguage?: 'pt' | 'en' | 'es';
      }>(`/resumes/public/${urlResumeId}`, {
        headers: {
          'x-resume-edit-token': urlToken,
        },
      });

      setEmail(data.email);
      setResumeId(data.resumeId);
      setPublicEditToken(urlToken);
      setPreviewData(data.previewData);
      setAnalysisData(data.analysis ?? null);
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
          analysisData: data.analysis ?? null,
          selectedTemplate: (data.previewData?.template_key as string) || 'harvard',
          targetLanguage: data.targetLanguage || 'pt',
          jobDescription: data.jobDescription || '',
          savedAt: Date.now(),
          selectedOfferCode: 'COMPLETE',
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

    // Restore pending checkout orderId
    const savedOrderId = localStorage.getItem(PENDING_ORDER_KEY);
    if (savedOrderId) setPendingOrderId(savedOrderId);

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
            setAnalysisData(parsed.analysisData);
            setPublicEditToken(parsed.publicEditToken);
            setTargetLanguage(parsed.targetLanguage || 'pt');
            setSelectedTemplate(parsed.selectedTemplate || 'harvard');
            if (parsed.selectedOfferCode) {
              setSelectedOfferCode(parsed.selectedOfferCode);
            }
            setRestoredFromCache(true);
            setStatus('complete');
            setRevealedSections([...REVEAL_ORDER]);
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

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (checkoutFallbackRef.current !== null) {
        clearTimeout(checkoutFallbackRef.current);
      }
      if (elapsedTimerRef.current !== null) {
        clearInterval(elapsedTimerRef.current);
      }
    };
  }, []);

  // Unlocking focus hook
  const focusUnlockCTA = () => {
    if (isUnlocking || isCheckoutProcessing) return;
    setIsUnlocking(true);
    
    setTimeout(() => {
      const cta = document.getElementById('checkout-btn');
      if (cta) {
        cta.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      
      setTimeout(() => {
        setIsUnlocking(false);
      }, 500);
      
      setTimeout(() => {
        setHighlightCTA(true);
        setTimeout(() => setHighlightCTA(false), 1000);
      }, 700);
    }, 150);
  };

  // Discard local session and start over
  const handleStartOver = () => {
    localStorage.removeItem(CANVAS_STATE_KEY);
    localStorage.removeItem(PENDING_ORDER_KEY);
    clearInputPayload();
    router.push('/canvas');
  };

  // Checkout Initiation
  const handleSelectOffer = (code: 'COMPLETE' | 'PDF_ONLY') => {
    setSelectedOfferCode(code);
    
    if (code === 'PDF_ONLY') {
      trackEvent('click_pdf_990', { resumeId });
    } else {
      trackEvent('click_complete_1900', { resumeId });
    }

    try {
      const saved = localStorage.getItem(CANVAS_STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CanvasPersistedState;
        parsed.selectedOfferCode = code;
        localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
      }
    } catch (e) {
      console.error('Failed to update selectedOfferCode in localStorage cache', e);
    }
  };

  const handleStartCheckout = async () => {
    if (!email || !resumeId || !publicEditToken) return;
    setIsCheckoutProcessing(true);
    setCouponError(null);

    const attribution = getAttributionSnapshot();
    const { utmSource, utmMedium, utmCampaign } = getLegacyUtmFields(attribution);
    const activeCoupon = couponCode.trim() || undefined;

    if (activeCoupon) {
      trackEvent('coupon_applied', {
        coupon: activeCoupon,
        resumeId,
      });
    }

    const uiLanguage = i18n.language;

    try {
      const data = await billingService.createPublicCheckout(
        email,
        resumeId,
        publicEditToken,
        '/canvas/resultado',
        utmSource,
        utmMedium,
        utmCampaign,
        activeCoupon,
        billingRegion,
        uiLanguage,
        attribution,
        undefined,
        selectedOfferCode
      );

      if (data.orderId) {
        localStorage.setItem(PENDING_ORDER_KEY, data.orderId);
      }

      const isInternalRedirect =
        data.initPoint.startsWith('/') ||
        (typeof window !== 'undefined' && data.initPoint.startsWith(window.location.origin));

      trackEvent('checkout_started', {
        resumeId,
        orderId: data.orderId ?? null,
        utmSource,
        utmMedium,
        utmCampaign,
        firstTouchSource: attribution.firstTouch?.utm_source ?? null,
        firstTouchMedium: attribution.firstTouch?.utm_medium ?? null,
        firstTouchCampaign: attribution.firstTouch?.utm_campaign ?? null,
        firstTouchContent: attribution.firstTouch?.utm_content ?? null,
        lastTouchSource: attribution.lastTouch?.utm_source ?? null,
        lastTouchMedium: attribution.lastTouch?.utm_medium ?? null,
        lastTouchCampaign: attribution.lastTouch?.utm_campaign ?? null,
        lastTouchContent: attribution.lastTouch?.utm_content ?? null,
        landingPage: attribution.landingPage ?? null,
        referrer: attribution.referrer ?? null,
        coupon: activeCoupon,
        isFree: isInternalRedirect,
      });

      if (selectedOfferCode === 'PDF_ONLY') {
        trackEvent('checkout_started_pdf_990', { resumeId, orderId: data.orderId ?? null });
      } else {
        trackEvent('checkout_started_complete_1900', { resumeId, orderId: data.orderId ?? null });
      }

      if (isInternalRedirect) {
        if (activeCoupon) {
          trackEvent('coupon_success', {
            coupon: activeCoupon,
            resumeId,
          });
        }
        const path = data.initPoint.startsWith('/')
          ? data.initPoint
          : data.initPoint.replace(window.location.origin, '');
        router.push(path);
        return;
      }

      if (checkoutFallbackRef.current !== null) {
        clearTimeout(checkoutFallbackRef.current);
      }
      window.location.href = data.initPoint;
      checkoutFallbackRef.current = setTimeout(() => {
        checkoutFallbackRef.current = null;
        setIsCheckoutProcessing(false);
      }, 8000);
    } catch (err) {
      const errorObj = err as { response?: { status?: number; data?: { message?: string } }; message?: string };
      const errorMessage = errorObj.response?.data?.message || errorObj.message || 'Erro de conexão. Tente novamente.';

      if (activeCoupon) {
        trackEvent('coupon_failed', {
          coupon: activeCoupon,
          resumeId,
          errorMessage,
        });
      }

      if (errorObj.response?.status === 401 || errorObj.response?.status === 403) {
        localStorage.removeItem(CANVAS_STATE_KEY);
        setStatus('error');
        setError({
          type: 'session_expired',
          message: 'canvas.sessionExpiredDesc',
        });
      } else if (activeCoupon && errorObj.response?.status !== undefined) {
        setCouponError(errorMessage);
      } else {
        addToast(errorMessage, 'error');
      }
      setIsCheckoutProcessing(false);
    }
  };

  const handleDismissPendingOrder = () => {
    localStorage.removeItem(PENDING_ORDER_KEY);
    setPendingOrderId(null);
  };

  const withTemplateKey = (data: Record<string, unknown>) => ({
    ...data,
    template_key:
      typeof data.template_key === 'string' && data.template_key.trim().length > 0
        ? data.template_key
        : selectedTemplate,
  });

  const handlePreviewClick = (trackResultEvent = false) => {
    if (previewClickInProgressRef.current) return;

    previewClickInProgressRef.current = true;
    setMobileDetailsRevealed(true);
    if (trackResultEvent) {
      trackEvent('result_preview_clicked', getResultAnalyticsParams());
    }
    trackEvent('cv_preview_clicked', {
      resumeId,
      origin: 'result_mobile',
    });

    if (!revealedSections.includes('preview')) {
      setRevealedSections((sections) =>
        sections.includes('preview') ? sections : [...sections, 'preview'],
      );
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById('preview-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
        window.setTimeout(() => {
          previewClickInProgressRef.current = false;
        }, 800);
      });
    });
  };

  const handleViewAnalysisClick = () => {
    setMobileDetailsRevealed(true);
    trackEvent('result_analysis_clicked', getResultAnalyticsParams());

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById('improvements-section')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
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
                      onClick={focusUnlockCTA}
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
                <>
                  {/* Seletor de Opções de Desbloqueio */}
                  <div className="space-y-2.5 pb-2.5 border-t border-border/40 pt-4">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80" suppressHydrationWarning>
                      {t('canvas.unlockOptionTitle')}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* COMPLETE Option */}
                      <div 
                        onClick={() => handleSelectOffer('COMPLETE')}
                        className={`relative rounded-xl border p-3 flex flex-col justify-between cursor-pointer transition-all duration-200 select-none ${
                          selectedOfferCode === 'COMPLETE' 
                            ? 'border-brand bg-brand/5 ring-1 ring-brand' 
                            : 'border-border/60 bg-surface/30 hover:border-border hover:bg-surface-hover/20'
                        }`}
                      >
                        <div className="absolute -top-2 right-2 rounded-full bg-brand/15 px-2 py-0.5 text-[9px] font-bold text-brand border border-brand/20">
                          {t('canvas.completeOfferBadge')}
                        </div>
                        <div className="pt-0.5">
                          <p className="text-xs font-bold text-foreground">{t('canvas.completeOfferTitle')}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{t('canvas.completeOfferDesc')}</p>
                        </div>
                        <p className="text-xs font-extrabold text-foreground mt-2">
                          {formatOfferPrice('COMPLETE', billingRegion, i18n.language)}
                        </p>
                      </div>

                      {/* PDF_ONLY Option */}
                      <div 
                        onClick={() => handleSelectOffer('PDF_ONLY')}
                        className={`relative rounded-xl border p-3 flex flex-col justify-between cursor-pointer transition-all duration-200 select-none ${
                          selectedOfferCode === 'PDF_ONLY' 
                            ? 'border-brand bg-brand/5 ring-1 ring-brand' 
                            : 'border-border/60 bg-surface/30 hover:border-border hover:bg-surface-hover/20'
                        }`}
                      >
                        <div className="absolute -top-2 right-2 rounded-full bg-muted-foreground/10 px-2 py-0.5 text-[9px] font-bold text-muted-foreground/80 border border-muted-foreground/20">
                          {t('canvas.pdfOfferBadge')}
                        </div>
                        <div className="pt-0.5">
                          <p className="text-xs font-bold text-foreground">{t('canvas.pdfOfferTitle')}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{t('canvas.pdfOfferDesc')}</p>
                        </div>
                        <p className="text-xs font-extrabold text-foreground mt-2">
                          {formatOfferPrice('PDF_ONLY', billingRegion, i18n.language)}
                        </p>
                      </div>
                    </div>

                    {/* Benefits & Disclaimer based on selected offer */}
                    <div className="bg-surface/30 rounded-xl p-3 border border-border/40 space-y-1.5 text-xs">
                      <p className="font-semibold text-foreground text-[10px] uppercase tracking-wider opacity-85">
                        {t('canvas.benefitsTitle')}
                      </p>
                      <ul className="space-y-1 text-[11px] text-muted-foreground">
                        {selectedOfferCode === 'COMPLETE' ? (
                          <>
                            <li className="flex items-center gap-1.5">
                              <span className="text-brand font-bold">✓</span> {t('canvas.benefitPdf')}
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-brand font-bold">✓</span> {t('canvas.benefitDocx')}
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-brand font-bold">✓</span> {t('canvas.benefitAts')}
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-brand font-bold">✓</span> {t('canvas.benefitSinglePay')}
                            </li>
                          </>
                        ) : (
                          <>
                            <li className="flex items-center gap-1.5">
                              <span className="text-brand font-bold">✓</span> {t('canvas.benefitPdfOnly')}
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-brand font-bold">✓</span> {t('canvas.benefitAtsClean')}
                            </li>
                            <li className="flex items-center gap-1.5">
                              <span className="text-brand font-bold">✓</span> {t('canvas.benefitSinglePay')}
                            </li>
                          </>
                        )}
                      </ul>
                      {selectedOfferCode === 'PDF_ONLY' && (
                        <p className="text-[10px] text-amber-600/90 dark:text-amber-400/90 font-medium pt-1.5 border-t border-border/20 leading-relaxed">
                          ⚠ {t('canvas.pdfOnlyDisclaimer')}
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="brand"
                    size="lg"
                    className={`w-full min-h-[4rem] h-auto py-2.5 text-sm font-bold shadow-lg transition-all duration-300 shadow-brand/25 hover:shadow-brand/40 hover:scale-[1.01] ${highlightCTA ? 'scale-[1.03] shadow-brand/50 ring-2 ring-brand ring-offset-2 ring-offset-background' : ''}`}
                    onClick={handleStartCheckout}
                    disabled={isCheckoutProcessing}
                    id="checkout-btn"
                  >
                    {isCheckoutProcessing ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {isCheckoutProcessing ? (
                      t('canvas.preparingPayment')
                    ) : (
                      <span className="flex min-w-0 flex-col items-center justify-center gap-0.5 leading-tight">
                        <span className="inline-flex items-center justify-center gap-1.5">
                          <FileText size={15} className="shrink-0" />
                          <span>{selectedOfferCode === 'PDF_ONLY' ? 'Desbloquear PDF' : t('canvas.unlockCompleteResume')}</span>
                        </span>
                        <span className="flex flex-wrap items-center justify-center gap-x-1 gap-y-0 text-center text-[11px] font-medium opacity-95">
                          <span>{selectedOfferCode === 'PDF_ONLY' ? 'Apenas PDF final' : t('canvas.unlockCompleteResumeItems')}</span>
                          <span className="opacity-70">·</span>
                          <span className="font-normal opacity-75">{t('canvas.promoFrom')}</span>
                          <span className="text-[10px] font-normal opacity-55 line-through">{formatOfferPrice(selectedOfferCode, billingRegion, i18n.language, 2)}</span>
                          <span className="font-normal opacity-75">{t('canvas.promoTo')}</span>
                          <span className="font-extrabold">{formatOfferPrice(selectedOfferCode, billingRegion, i18n.language)}</span>
                        </span>
                      </span>
                    )}
                  </Button>

                  <div className={`grid gap-3 mt-2 ${selectedOfferCode === 'PDF_ONLY' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12 w-full gap-1.5 text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
                      onClick={() => {
                        handlePreviewClick(true);
                      }}
                    >
                      <span>{t('canvas.viewResume')}</span>
                      <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Button>

                    {selectedOfferCode !== 'PDF_ONLY' && (
                      <Button
                        type="button"
                        variant="outline"
                        className="h-12 w-full gap-1.5 text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
                        onClick={handleViewAnalysisClick}
                      >
                        <span>{t('canvas.viewAnalysis')}</span>
                        <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </Button>
                    )}
                  </div>

                  <div className="mt-2 mb-0.5 text-center text-[10px] font-medium text-muted-foreground/70 leading-normal">
                    <span>{t('canvas.checkoutFooterHelper')}</span>
                  </div>

                  {/* Coupon inline */}
                  {!showCouponInput ? (
                    <div className="flex justify-end pt-0.5">
                      <button
                        type="button"
                        onClick={() => setShowCouponInput(true)}
                        className="text-[10px] font-medium text-muted-foreground/70 hover:text-foreground transition-colors"
                      >
                        {t('canvas.hasCoupon')}
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 animate-in fade-in zoom-in-95 duration-200">
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                          <Ticket size={13} className="text-muted-foreground/40 group-focus-within:text-brand transition-colors" />
                        </div>
                        <Input
                          id="coupon-code-input"
                          type="text"
                          placeholder={t('canvas.couponPlaceholder')}
                          value={couponCode}
                          className="h-9 pl-8 pr-8 text-[10px] font-medium text-center uppercase tracking-wider bg-surface/50 border-border/40 hover:border-border/80 focus-visible:ring-1 focus-visible:ring-brand/30 focus-visible:border-brand/50 transition-all rounded-lg placeholder:text-muted-foreground/30 shadow-sm"
                          onChange={(e) => {
                            setCouponCode(e.target.value.toUpperCase());
                            setCouponError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') void handleStartCheckout();
                          }}
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setShowCouponInput(false);
                            setCouponCode('');
                            setCouponError(null);
                          }}
                          className="absolute inset-y-0 right-1 flex items-center justify-center w-7 text-muted-foreground/40 hover:text-foreground transition-colors"
                          aria-label="Cancelar cupom"
                        >
                          <X size={12} />
                        </button>
                      </div>
                      {couponError && (
                        <p className="mt-1 text-[10px] text-destructive flex items-center justify-center gap-1">
                          <AlertCircle size={10} className="shrink-0" />
                          {couponError}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {selectedOfferCode !== 'PDF_ONLY' && (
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
                    className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft"
                  >
                    <h3 className="text-base font-medium tracking-tight text-foreground mb-3 flex items-center gap-2">
                      <TrendingUp size={16} className="text-brand shrink-0" />
                      {t('canvas.whatImproved')}
                    </h3>
                    <div className="space-y-4">
                      {analysisData?.improvements.map((improvement, index) => {
                        const isBlocked = index > 0;
                        return (
                          <div
                            key={index}
                            className={
                              (index > 0 ? "border-t border-border/10 pt-3 " : "") +
                              "flex items-start justify-between gap-3" +
                              (isBlocked ? " cursor-pointer select-none" : "")
                            }
                            onClick={isBlocked ? focusUnlockCTA : undefined}
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              {isBlocked ? (
                                <Lock size={14} className="text-muted-foreground/60 shrink-0 mt-0.5" />
                              ) : (
                                <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-foreground">
                                  {t(improvement.title, { defaultValue: improvement.title, keySeparator: false, nsSeparator: false })}
                                </p>
                                <p className={`mt-0.5 text-xs text-muted-foreground leading-relaxed ${isBlocked ? 'blur-[4px] opacity-40 select-none' : ''}`}>
                                  {t(improvement.description, { defaultValue: improvement.description, keySeparator: false, nsSeparator: false })}
                                </p>
                              </div>
                            </div>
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
                    className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft"
                  >
                  <h3 className="text-base font-medium tracking-tight text-foreground mb-3">{t('canvas.keywordsIncorporated')}</h3>
                  {(() => {
                    const rawSkills = Array.isArray((previewData as Record<string, unknown>)?.skills)
                      ? (previewData as Record<string, unknown>).skills
                      : [];
                    const allKeywords = (rawSkills as unknown[]).flatMap((g) => {
                      if (typeof g === 'string') {
                        return [g];
                      }
                      if (typeof g === 'object' && g !== null) {
                        const record = g as Record<string, unknown>;
                        if (Array.isArray(record.items)) {
                          return record.items.filter((item): item is string => typeof item === 'string');
                        }
                        if (typeof record.name === 'string') {
                          return [record.name];
                        }
                      }
                      return [];
                    });
                    const visibleKeywords = allKeywords.slice(0, 3);
                    const remainingCount = Math.max(0, allKeywords.length - 3);

                    if (visibleKeywords.length === 0) return <p className="text-xs text-muted-foreground">{t('canvas.noKeywordsFound')}</p>;

                    return (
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
                              className="inline-flex items-center gap-1.5 rounded-lg bg-surface-hover/50 px-3 py-1 text-[11px] font-medium text-muted-foreground/70 border border-transparent cursor-pointer hover:bg-brand/10 hover:text-brand hover:border-brand/30 transition-colors"
                              onClick={focusUnlockCTA}
                            >
                              <Lock size={10} />
                              {t('canvas.blockedKeywords', { count: remainingCount })}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          {t('canvas.keywordsInReport', { count: allKeywords.length })}
                        </p>
                      </div>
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
                    className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft"
                  >
                  <h3 className="text-base font-medium tracking-tight text-foreground mb-1 flex items-center gap-2">
                    <Lock size={15} className="text-muted-foreground/60 shrink-0" />
                    {t('canvas.fullReport')}
                  </h3>

                  <p className="text-xs text-muted-foreground/80 font-medium mb-3 leading-relaxed" suppressHydrationWarning>
                    {t('canvas.fullReportAuxiliary')}
                  </p>
                  
                  {analysisData && (() => {
                    const blockedImprovementsCount = Math.max(0, (analysisData.improvements?.length || 0) - 1);
                    const blockedStrengthsCount = Math.max(0, (analysisData.strengths?.length || 0) - 1);
                    const blockedAttentionCount = analysisData.attentionPoints?.length || 0;
                    const blockedRecsCount = analysisData.recommendations?.length || 0;
                    const totalBlockedCount = blockedImprovementsCount + blockedStrengthsCount + blockedAttentionCount + blockedRecsCount;

                    return (
                      <div className="mb-3 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-semibold text-amber-700 dark:text-amber-400">
                        {t('canvas.blockedReport', { count: totalBlockedCount })}
                      </div>
                    );
                  })()}

                  {analysisData && analysisData.strengths.length > 0 && (
                    <div className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-green-500/15 bg-green-500/5 px-4 py-2">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground leading-relaxed">{analysisData.strengths[0]}</p>
                        </div>
                      </div>
                      <span className="bg-green-500/10 text-green-600 dark:text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shrink-0 mt-0.5">
                        {t('canvas.visible', { defaultValue: 'VISÍVEL' })}
                      </span>
                    </div>
                  )}

                  {analysisData && (() => {
                    const rawSkills = Array.isArray((previewData as Record<string, unknown>)?.skills)
                      ? (previewData as Record<string, unknown>).skills
                      : [];
                    const allKeywords = (rawSkills as unknown[]).flatMap((g) => {
                      if (typeof g === 'string') {
                        return [g];
                      }
                      if (typeof g === 'object' && g !== null) {
                        const record = g as Record<string, unknown>;
                        if (Array.isArray(record.items)) {
                          return record.items.filter((item): item is string => typeof item === 'string');
                        }
                        if (typeof record.name === 'string') {
                          return [record.name];
                        }
                      }
                      return [];
                    });
                    const hiddenKeywords = Math.max(0, allKeywords.length - 3);
                    const blockedImprovementsCount = Math.max(0, (analysisData.improvements?.length || 0) - 1);

                    const rows = [
                      {
                        show: blockedImprovementsCount > 0,
                        text: t('canvas.blockedImprovements', { count: blockedImprovementsCount }),
                      },
                      {
                        show: analysisData.strengths.length > 1,
                        text: t('canvas.blockedStrengths', { count: analysisData.strengths.length - 1 }),
                      },
                      {
                        show: analysisData.attentionPoints.length > 0,
                        text: t('canvas.blockedAttentionPoints', { count: analysisData.attentionPoints.length }),
                      },
                      {
                        show: analysisData.recommendations.length > 0,
                        text: t('canvas.blockedRecommendations', { count: analysisData.recommendations.length }),
                      },
                      {
                        show: hiddenKeywords > 0,
                        text: t('canvas.blockedTerms', { count: hiddenKeywords }),
                      },
                    ];

                    const activeRows = rows.filter(r => r.show);

                    if (activeRows.length === 0) return null;

                    return (
                      <div className="space-y-3 mt-4">
                        {activeRows.map((row, idx) => (
                          <div key={idx} className="border-t border-border/10 pt-3">
                            <div 
                              className="flex items-center gap-2.5 cursor-pointer group"
                              onClick={focusUnlockCTA}
                            >
                              <Lock size={12} className="text-muted-foreground/40 shrink-0 group-hover:text-brand/70 transition-colors" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                                  {row.text}
                                </p>
                                <p className="text-[10px] text-muted-foreground/50 mt-0.5">
                                  {t('canvas.unlockToSeeDetails')}
                                </p>
                              </div>
                              <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground/70 shrink-0 ml-auto">
                                <Lock size={10} /> Pro
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Card 5: Repeated Checkout CTA */}
            {status === 'complete' && (
              <motion.div
                key="secondary-checkout-cta"
                variants={sectionVariants}
                initial="hidden"
                animate="visible"
                className={`order-3 rounded-2xl border border-brand/30 bg-brand/5 p-6 shadow-soft space-y-4 lg:order-none ${mobileDetailsClassName}`}
              >
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-foreground" suppressHydrationWarning>
                    {t('canvas.resultSecondaryCtaTitle')}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed font-medium" suppressHydrationWarning>
                    {t('canvas.resultSecondaryCtaText')}
                  </p>
                </div>

                <Button
                  variant="brand"
                  size="lg"
                  className="w-full h-12 text-sm font-bold shadow-lg transition-all duration-300 shadow-brand/25 hover:shadow-brand/40"
                  onClick={() => {
                    trackEvent('result_secondary_checkout_clicked', getResultAnalyticsParams());
                    void handleStartCheckout();
                  }}
                  disabled={isCheckoutProcessing}
                >
                  {isCheckoutProcessing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FileText size={16} className="mr-2 shrink-0" />
                  )}
                  {isCheckoutProcessing ? (
                    t('canvas.preparingPayment')
                  ) : (
                    <span suppressHydrationWarning>
                      {t('canvas.resultSecondaryCtaBtn')} {formatOfferPrice(selectedOfferCode, billingRegion, i18n.language)}
                    </span>
                  )}
                </Button>
              </motion.div>
            )}
          </>
        )}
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
                  selectedTemplate={selectedTemplate}
                  jobDescription={jobDescription}
                  isPublic
                  publicEditToken={publicEditToken}
                  onDownloadClick={focusUnlockCTA}
                  onTemplateChange={async (template) => {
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
                  onSaveEdit={async (updatedData) => {
                    const normalizedData = withTemplateKey(updatedData);
                    setPreviewData(normalizedData);
                    if (resumeId && publicEditToken) {
                      try {
                        await api.patch(
                          `/resumes/public/${resumeId}`,
                          { data: normalizedData },
                          { headers: { 'x-resume-edit-token': publicEditToken } },
                        );
                        const saved = localStorage.getItem(CANVAS_STATE_KEY);
                        if (saved) {
                          const parsed = JSON.parse(saved);
                          parsed.previewData = normalizedData;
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
                  }}
                />
              </div>

              <div 
                className="hidden lg:block mt-3 text-center cursor-pointer group select-none"
                onClick={focusUnlockCTA}
              >
                <p className="text-xs font-semibold text-brand flex items-center justify-center gap-1.5 group-hover:opacity-85 transition-opacity">
                  <Lock size={12} className="shrink-0 group-hover:scale-105 transition-transform" />
                  <span className="group-hover:underline underline-offset-2">
                    {t('canvas.alignedPercent', { score: analysisData?.alignmentScore ?? 90 })}
                  </span>
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground leading-relaxed group-hover:text-muted-foreground/80 transition-colors">
                  {t('canvas.downloadDescLong')}
                </p>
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
                      <span className="text-[#00B1EA] leading-none text-[8px]">●</span>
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
          <div 
            className="text-center cursor-pointer group select-none"
            onClick={focusUnlockCTA}
          >
            <p className="text-xs font-semibold text-brand flex items-center justify-center gap-1.5 group-hover:opacity-85 transition-opacity">
              <Lock size={12} className="shrink-0 group-hover:scale-105 transition-transform" />
              <span className="group-hover:underline underline-offset-2">
                {t('canvas.alignedPercent', { score: analysisData?.alignmentScore ?? 90 })}
              </span>
            </p>
            <p className="mt-1 text-[10px] text-muted-foreground leading-relaxed group-hover:text-muted-foreground/80 transition-colors">
              {t('canvas.downloadDescLong')}
            </p>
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
                  <span className="text-[#00B1EA] leading-none text-[8px]">●</span>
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
        onSelect={(template) => {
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
          onSave={async (updatedData) => {
            const normalizedData = withTemplateKey(updatedData);
            setPreviewData(normalizedData);
            if (resumeId && publicEditToken) {
              try {
                await api.patch(
                  `/resumes/public/${resumeId}`,
                  { data: normalizedData },
                  { headers: { 'x-resume-edit-token': publicEditToken } },
                );
                const saved = localStorage.getItem(CANVAS_STATE_KEY);
                if (saved) {
                  const parsed = JSON.parse(saved);
                  parsed.previewData = normalizedData;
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
          }}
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
      {pendingOrderId && (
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
              href={`/pedido/${pendingOrderId}`}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-2 text-xs font-bold text-white transition-colors shrink-0"
            >
              {t('canvas.viewOrder')}
              <ExternalLink size={12} />
            </a>
            <button
              type="button"
              onClick={handleDismissPendingOrder}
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
