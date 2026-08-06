'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation, Trans } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, Lock, Loader2, X, ExternalLink,
} from 'lucide-react';

import { billingService } from '@/services/billing.service';
import { trackEvent, identifyUser } from '@/lib/analytics';
import { getAttributionSnapshot, getLegacyUtmFields } from '@/lib/attribution';
import { useToastStore } from '@/store/toastStore';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useSupportChannel } from '@/hooks/useSupportChannel';
import { useBillingRegion } from '@/hooks/useBillingRegion';
import { isValidPersona } from '@/hooks/useCanvasPersona';


import {
  type CanvasPersistedState,
  type InputPayload,
  type ResultError,
  type ResultPageStatus,
} from '@/features/canvas/domain';
import { useResumeGeneration } from '@/features/canvas/generation';
import { useResultActions, useResultReveal } from '@/features/canvas/result';
import {
  ResultCheckoutBar,
  ResultErrorState,
  ResultPreview,
  ResultReport,
  ResultScore,
} from '@/features/canvas/result/components';
import {
  clearCanvasResultSession,
  recoverPublicCanvasResult,
  saveGeneratedCanvasResult,
  saveRecoveredCanvasResult,
  useCanvasResultSession,
} from '@/features/canvas/session';

import EditResumeModal from '@/components/curriculos/EditResumeModal';
import { TemplatePickerModal } from '@/components/curriculos/TemplatePickerModal';
import { LanguagePickerModal } from '@/components/curriculos/LanguagePickerModal';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import GeneratingSteps from '@/components/canvas/GeneratingSteps';
import { Button } from '@/components/ui/button';
import type { ResumeAnalysis } from '@/types';
import { MOCK_JOBS } from '@/lib/mockJobs';

const PENDING_ORDER_KEY = 'applin_pending_order_id';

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
  
  const addToast = useToastStore((state) => state.addToast);
  useBillingCatalog();
  const resumeGeneration = useResumeGeneration();
  const {
    revealedSections,
    startRevealSequence: startRevealAnimation,
    showAllSections,
    revealSection,
  } = useResultReveal({
    onComplete: () => setStatus('complete'),
  });
  const resolveResultSession = useCanvasResultSession(searchParams);


  const checkoutFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultsTopRef = useRef<HTMLDivElement>(null);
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

  const applyResultState = (state: CanvasPersistedState) => {
    setEmail(state.email);
    setJobDescription(state.jobDescription || '');
    setResumeId(state.resumeId);
    setPreviewData(state.previewData);
    setAnalysisData(state.analysisData);
    setPublicEditToken(state.publicEditToken);
    setTargetLanguage(state.targetLanguage || 'pt');
    setSelectedTemplate(state.selectedTemplate || 'harvard');
  };

  const startRevealSequence = () => {
    setStatus('revealing');
    startRevealAnimation();
  };

  const generateResume = async (payload: InputPayload) => {
    setStatus('loading');
    setError(null);

    trackEvent('cv_optimization_started', {
      sourceMode: payload.fileBase64 ? 'file' : 'rawText',
      language: payload.targetLanguage,
      template: payload.selectedTemplate,
      jobDescriptionLength: payload.jobDescription.length,
    });

    const result = await resumeGeneration.generate(payload);
    if (!result.ok) {
      if (result.aborted) return;

      setError({
        type: result.error.type,
        message: result.error.message,
      });

      trackEvent('cv_optimization_failed', {
        errorMessage: result.error.message,
        statusCode: result.error.statusCode,
      });
      setStatus('error');
      return;
    }

    const { payload: generatedPayload, response } = result.data;
    const stateToSave = saveGeneratedCanvasResult(generatedPayload, response);
    applyResultState(stateToSave);

    trackEvent('cv_optimization_success', {
      resumeId: response.resumeId,
      atsScore: response.analysis?.alignmentScore ?? null,
    });

    identifyUser(generatedPayload.email);
    startRevealSequence();
  };

  const recoverSession = async (urlResumeId: string, urlToken: string) => {
    setStatus('recovering');
    setError(null);

    try {
      const data = await recoverPublicCanvasResult(urlResumeId, urlToken);
      const recoveredState = saveRecoveredCanvasResult(data, urlToken);
      applyResultState(recoveredState);
      setRestoredFromCache(true);

      const cleanQuery = new URLSearchParams(window.location.search);
      cleanQuery.delete('resumeId');
      cleanQuery.delete('token');
      router.replace(window.location.pathname + (cleanQuery.toString() ? '?' + cleanQuery.toString() : ''), { scroll: false });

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

  useEffect(() => {
    const savedOrderId = localStorage.getItem(PENDING_ORDER_KEY);
    if (savedOrderId) setPendingOrderId(savedOrderId);

    const sessionSource = resolveResultSession();
    switch (sessionSource.type) {
      case 'url-recovery':
        void recoverSession(sessionSource.resumeId, sessionSource.publicEditToken);
        return;
      case 'local-result':
        applyResultState(sessionSource.state);
        setRestoredFromCache(true);
        setStatus('complete');
        showAllSections();
        return;
      case 'input-payload':
        void generateResume(sessionSource.payload);
        return;
      case 'redirect':
        router.replace('/canvas');
        return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup effect
  useEffect(() => {
    return () => {
      if (checkoutFallbackRef.current !== null) {
        clearTimeout(checkoutFallbackRef.current);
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
    clearCanvasResultSession();
    localStorage.removeItem(PENDING_ORDER_KEY);
    router.push('/canvas');
  };

  // Checkout Initiation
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
        attribution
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
        clearCanvasResultSession();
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

  const resultActions = useResultActions({
    resumeId,
    publicEditToken,
    selectedTemplate,
    previewData,
    isCheckoutProcessing,
    isUnlocking,
    getResultAnalyticsParams,
    startCheckout: handleStartCheckout,
    focusUnlockCTA,
    setMobileDetailsRevealed,
    revealPreviewSection: () => revealSection('preview'),
    setSelectedTemplate,
    setPreviewData,
    setTargetLanguage,
    setStatusError: (nextError) => {
      setStatus('error');
      setError(nextError);
    },
    onStartOver: () => localStorage.removeItem(PENDING_ORDER_KEY),
  });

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
              elapsedSeconds={resumeGeneration.elapsedSeconds}
            />
          </motion.div>
        </div>
      </div>
    );
  }

  if (status === 'error' && error) {
    return (
      <ResultErrorState
        error={error}
        support={support}
        t={t}
        onBackToForm={() => {
          if (error.type === 'session_expired') {
            resultActions.startOver();
          } else {
            router.push('/canvas');
          }
        }}
      />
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
              <ResultScore analysis={analysisData} isMockJob={isMockJob} t={t} />

              {status === 'complete' && (
                <ResultCheckoutBar
                  billingRegion={billingRegion}
                  couponCode={couponCode}
                  couponError={couponError}
                  highlightCTA={highlightCTA}
                  isCheckoutProcessing={isCheckoutProcessing}
                  language={i18n.language}
                  showCouponInput={showCouponInput}
                  t={t}
                  onChangeCoupon={(nextCoupon) => {
                    setCouponCode(nextCoupon);
                    setCouponError(null);
                  }}
                  onCloseCoupon={() => {
                    setShowCouponInput(false);
                    setCouponCode('');
                    setCouponError(null);
                  }}
                  onPrimaryClick={() => void handleStartCheckout()}
                  onShowCouponInput={() => setShowCouponInput(true)}
                  onViewAnalysis={resultActions.viewAnalysis}
                  onViewResume={() => resultActions.viewPreview(true)}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <ResultReport
          analysis={analysisData}
          improvementsRevealed={improvementsRevealed}
          keywordsRevealed={keywordsRevealed}
          mobileDetailsClassName={mobileDetailsClassName}
          previewData={previewData}
          sectionVariants={sectionVariants}
          t={t}
          onLockedFeatureClick={resultActions.focusUnlockCTA}
        />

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
            <ResultCheckoutBar
              billingRegion={billingRegion}
              couponCode={couponCode}
              couponError={couponError}
              isCheckoutProcessing={isCheckoutProcessing}
              language={i18n.language}
              secondary
              t={t}
              onChangeCoupon={(nextCoupon) => {
                setCouponCode(nextCoupon);
                setCouponError(null);
              }}
              onCloseCoupon={() => {
                setShowCouponInput(false);
                setCouponCode('');
                setCouponError(null);
              }}
              onPrimaryClick={() => void handleStartCheckout()}
              onSecondaryAction={() => void resultActions.startSecondaryCheckout()}
              onShowCouponInput={() => setShowCouponInput(true)}
            />
          </motion.div>
        )}
      </div>

      {/* Right Column: PDF Preview / Customizer */}
      <ResultPreview
        mobileDetailsClassName={mobileDetailsClassName}
        revealed={previewRevealed}
        sectionVariants={sectionVariants}
        skeleton={<SkeletonPreviewPane />}
      >
              <div className="overflow-y-auto rounded-xl scrollbar-thin scrollbar-thumb-border/50 scrollbar-track-transparent lg:max-h-[calc(100vh-6rem)]">
                <ResumePreviewCanvas
                  resumeId={resumeId}
                  resumeData={previewData}
                  selectedTemplate={selectedTemplate}
                  jobDescription={jobDescription}
                  isPublic
                  publicEditToken={publicEditToken}
                  onDownloadClick={resultActions.focusUnlockCTA}
                  onTemplateChange={(template) => {
                    void resultActions.changeTemplate(template);
                  }}
                  onSaveEdit={async (updatedData) => {
                    try {
                      await resultActions.saveResumeData(updatedData);
                    } catch {
                      alert(t('canvas.errorSaveServer'));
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
      </ResultPreview>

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
          setLanguagePickerOpen(false);
          await resultActions.changeLanguage(lang);
        }}
      />

      {isEditModalOpen && previewData && (
        <EditResumeModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          initialData={previewData}
          onSave={async (updatedData) => {
            try {
              await resultActions.saveResumeData(updatedData);
            } catch {
              alert(t('canvas.errorSaveServer'));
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
