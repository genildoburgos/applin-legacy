'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation, Trans } from 'react-i18next';
import GuidedHeroForm from '@/components/curriculos/GuidedHeroForm';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import GeneratingSteps from '@/components/canvas/GeneratingSteps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Sparkles, AlertCircle, Loader2, CheckCircle2, ExternalLink, X, Target, TrendingUp, Lock, FileText, Ticket, ArrowDown, CreditCard, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { billingService } from '@/services/billing.service';
import EditResumeModal from '@/components/curriculos/EditResumeModal';
import SkeletonPreview from '@/components/canvas/SkeletonPreview';
import { TemplatePickerModal } from '@/components/curriculos/TemplatePickerModal';
import { LanguagePickerModal, getLanguageLabel } from '@/components/curriculos/LanguagePickerModal';
import { AnimatePresence, motion } from 'framer-motion';
import { Settings, Layout, Globe, ChevronDown, ChevronUp, ChevronRight } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { formatCurrency, MICRO_SAAS_PRICE, MICRO_SAAS_PRICE_LABEL } from '@/lib/billing';
import type { ResumeAnalysis } from '@/types';
import { useToastStore } from '@/store/toastStore';
import { SUPPORT_WHATSAPP_URL } from '@/lib/constants';
import {
  CANVAS_STATE_KEY,
  PUBLIC_RECOVERY_EXPIRED_MESSAGE,
  clearPersistedCanvasRecoveryState,
  isExpiredPublicRecoveryError,
  stripRecoveryParams,
} from './canvasRecovery';

interface PublicGenerateResponse {
  resumeId: string;
  previewData: Record<string, unknown>;
  analysis?: ResumeAnalysis | null;
  publicEditToken?: string | null;
}

interface ApiErrorShape {
  response?: {
    status?: number;
    data?: {
      message?: string;
    };
  };
  message?: string;
}

const PENDING_ORDER_KEY = 'applin_pending_order_id';
const CANVAS_STATE_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

interface CanvasPersistedState {
  email: string;
  resumeId: string;
  publicEditToken: string;
  previewData: Record<string, unknown>;
  analysisData: import('@/types').ResumeAnalysis | null;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  jobDescription?: string;
  savedAt: number;
}

export default function CanvasFlow() {
  const router = useRouter();
  const { t } = useTranslation();
  const toApiError = (error: unknown): ApiErrorShape =>
    typeof error === 'object' && error !== null ? (error as ApiErrorShape) : {};
  
  // Form State
  const [email, setEmail] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [sourceMode, setSourceMode] = useState<'file' | 'rawText' | null>(null);
  const [targetLanguage, setTargetLanguage] = useState<'pt' | 'en' | 'es'>('pt');
  const [selectedTemplate, setSelectedTemplate] = useState('harvard');

  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  // Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<Record<string, unknown> | null>(null);
  const [analysisData, setAnalysisData] = useState<ResumeAnalysis | null>(null);
  const [publicEditToken, setPublicEditToken] = useState<string | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(false);

  const addToast = useToastStore((state) => state.addToast);
  const [showTimeoutRecovery, setShowTimeoutRecovery] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Edit / Payment State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCheckoutProcessing, setIsCheckoutProcessing] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  // Indica que o estado foi restaurado do cache (mostra aviso ao usuário)
  const [restoredFromCache, setRestoredFromCache] = useState(false);
  // Modal para ver a vaga usada na otimização
  const [isJobDescriptionModalOpen, setIsJobDescriptionModalOpen] = useState(false);
  // Cupom administrativo de gratuidade
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Tempo investido (em minutos) desde que o currículo foi gerado/restaurado
  const [minutesInvested, setMinutesInvested] = useState(0);
  const generatedAtRef = useRef<number | null>(null);
  const lastTrackedPreviewResumeIdRef = useRef<string | null>(null);
  const hasTrackedCanvasViewRef = useRef(false);

  // Controle de UX do CTA de Desbloqueio
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [highlightCTA, setHighlightCTA] = useState(false);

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

  // Ref para o timeout de fallback do redirect do checkout.
  // Permite cancelar um timer anterior se o usuário tentar pagar novamente
  // antes do timeout expirar, evitando que um timer fantasma libere o botão
  // no meio de um novo checkout.
  const checkoutFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultsTopRef = useRef<HTMLDivElement>(null);

  const { config } = useBillingCatalog();
  const microSaasPrice = config?.microSaasPrice ?? MICRO_SAAS_PRICE;

  const clearExpiredRecoveryState = () => {
    if (typeof window === 'undefined') return;

    clearPersistedCanvasRecoveryState(window.localStorage);
    setResumeId(null);
    setPublicEditToken(null);
    setPreviewData(null);
    setAnalysisData(null);
    setRestoredFromCache(false);
  };

  // Restaura currículo gerado do localStorage ao montar (persiste entre F5 e navegações)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Se houver parâmetros de recuperação na URL, não carrega do localStorage (prioriza a recuperação oficial)
    const params = new URLSearchParams(window.location.search);
    if (params.get('resumeId') && params.get('token')) {
      return;
    }

    // Restaura orderId pendente
    const savedOrderId = localStorage.getItem(PENDING_ORDER_KEY);
    if (savedOrderId) setPendingOrderId(savedOrderId);

    // Restaura estado do currículo gerado
    try {
      const raw = localStorage.getItem(CANVAS_STATE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as CanvasPersistedState;
      // Verifica expiração de 24h
      if (!parsed.savedAt || Date.now() - parsed.savedAt > CANVAS_STATE_TTL_MS) {
        localStorage.removeItem(CANVAS_STATE_KEY);
        return;
      }
      // Restaura todos os campos
      if (parsed.email) setEmail(parsed.email);
      if (parsed.resumeId) setResumeId(parsed.resumeId);
      if (parsed.publicEditToken) setPublicEditToken(parsed.publicEditToken);
      if (parsed.previewData) setPreviewData(parsed.previewData);
      if (parsed.analysisData) setAnalysisData(parsed.analysisData);
      if (parsed.selectedTemplate) setSelectedTemplate(parsed.selectedTemplate);
      if (parsed.targetLanguage) setTargetLanguage(parsed.targetLanguage);
      if (parsed.jobDescription) setJobDescription(parsed.jobDescription);
      setRestoredFromCache(true);
    } catch {
      localStorage.removeItem(CANVAS_STATE_KEY);
    }
  }, []);

  // Track canvas viewed on mount
  useEffect(() => {
    if (!hasTrackedCanvasViewRef.current) {
      trackEvent('canvas_viewed', {
        hasResumeInUrl: typeof window !== 'undefined' ? Boolean(new URLSearchParams(window.location.search).get('resumeId')) : false,
        restoredFromCache: typeof window !== 'undefined' ? Boolean(localStorage.getItem(CANVAS_STATE_KEY)) : false,
      });
      hasTrackedCanvasViewRef.current = true;
    }
  }, []);

  // Track paywall and preview view when previewData is loaded
  useEffect(() => {
    if (previewData && resumeId && lastTrackedPreviewResumeIdRef.current !== resumeId) {
      trackEvent('paywall_viewed', {
        resumeId,
        atsScore: analysisData?.alignmentScore ?? null,
      });
      lastTrackedPreviewResumeIdRef.current = resumeId;
    }
  }, [previewData, resumeId, analysisData]);

  // Restaura sessão através do link de e-mail de recuperação (query params)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const urlResumeId = params.get('resumeId');
    const urlToken = params.get('token');

    if (!urlResumeId || !urlToken) return;

    const loadSession = async () => {
      setIsLoadingSession(true);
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

        // Atualiza os estados locais
        if (data.email) setEmail(data.email);
        setResumeId(data.resumeId);
        setPublicEditToken(urlToken);
        setPreviewData(data.previewData);
        setAnalysisData(data.analysis ?? null);
        if (data.jobDescription) setJobDescription(data.jobDescription);
        if (data.targetLanguage) setTargetLanguage(data.targetLanguage);
        if (data.previewData?.template_key && typeof data.previewData.template_key === 'string') {
          setSelectedTemplate(data.previewData.template_key);
        }

        // Persiste o estado restaurado no localStorage (24h)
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
          };
          localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(stateToSave));
        } catch (e) {
          console.error('Failed to save restored state to localStorage', e);
        }

        setRestoredFromCache(true);

        // Limpa apenas resumeId e token da URL
        router.replace(stripRecoveryParams(window.location.search), { scroll: false });
      } catch (err: unknown) {
        console.error('Failed to load recovery session', err);
        const apiError = toApiError(err);
        if (isExpiredPublicRecoveryError(err) || apiError.response?.status === 401 || apiError.response?.status === 403) {
          clearExpiredRecoveryState();
          setSessionExpired(true);
          setError('Sua sessão expirou. Gere novamente seu currículo — leva cerca de 2 minutos.');
          router.replace(stripRecoveryParams(window.location.search), { scroll: false });
          return;
        }
        setError('Não foi possível carregar o currículo de recuperação. O link pode ser inválido ou expirado.');
        // Limpa os parâmetros inválidos da URL para evitar loops
        router.replace(stripRecoveryParams(window.location.search), { scroll: false });
      } finally {
        setIsLoadingSession(false);
      }
    };

    loadSession();
  }, [router]);

  // Capture UTM parameters from URL search query on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const params = new URLSearchParams(window.location.search);
      const utmSource = params.get('utm_source');
      const utmMedium = params.get('utm_medium');
      const utmCampaign = params.get('utm_campaign');

      if (utmSource) {
        sessionStorage.setItem('utm_source', utmSource);
      }
      if (utmMedium) {
        sessionStorage.setItem('utm_medium', utmMedium);
      }
      if (utmCampaign) {
        sessionStorage.setItem('utm_campaign', utmCampaign);
      }
    } catch (e) {
      console.error('Failed to capture UTM params', e);
    }
  }, []);

  // Iframe breakout and notification handler — redirects from MP callback
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isIframe = window.self !== window.top;
    if (isIframe) return; // Não faz nada em contexto de iframe

    return () => {};
  }, []);

  // Limpa o timeout de fallback do checkout ao desmontar o componente
  // para evitar setState em componente já desmontado.
  useEffect(() => {
    return () => {
      if (checkoutFallbackRef.current !== null) {
        clearTimeout(checkoutFallbackRef.current);
      }
    };
  }, []);

  // Payment result handler — redirect to /pedido page for clean status tracking
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const status = params.get('payment_status');
    const isIframe = window.self !== window.top;
    
    if (!isIframe && (status === 'success' || status === 'pending' || status === 'failure')) {
      const savedOrderId = localStorage.getItem(PENDING_ORDER_KEY);

      // Redireciona para a tela oficial de pedido com status
      if (savedOrderId) {
        const suffix = status === 'failure' ? '?status=failure' : '';
        router.replace(`/pedido/${savedOrderId}${suffix}`);
        return;
      }

      // Limpa query params do MP da barra de endereços (caso de fallback sem orderId)
      const newParams = new URLSearchParams(window.location.search);
      ['payment_status','payment_id','collection_id','collection_status','status',
       'external_reference','payment_type','merchant_order_id','preference_id'].forEach(p => newParams.delete(p));
      const queryStr = newParams.toString();
      router.replace(`/canvas${queryStr ? `?${queryStr}` : ''}`, { scroll: false });

      if (status === 'success') {
        setIsSuccessModalOpen(true);
      }
    }
  }, [router]);

  // Timer: conta minutos investidos desde a geração/restauração do currículo
  useEffect(() => {
    if (!previewData) {
      generatedAtRef.current = null;
      setMinutesInvested(0);
      return;
    }

    if (!generatedAtRef.current) {
      generatedAtRef.current = Date.now();
    }

    const interval = setInterval(() => {
      if (generatedAtRef.current) {
        const mins = Math.floor((Date.now() - generatedAtRef.current) / 60000);
        setMinutesInvested(mins);
      }
    }, 30000); // Atualiza a cada 30s

    return () => clearInterval(interval);
  }, [previewData]);

  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit = emailValido && jobDescription.trim() && (file || rawText.trim());
  const withTemplateKey = (data: Record<string, unknown>) => ({
    ...data,
    template_key:
      typeof data.template_key === 'string' && data.template_key.trim().length > 0
        ? data.template_key
        : selectedTemplate,
  });

  const handleGenerate = async () => {
    if (!emailValido) {
      setError(t('canvas.errorInvalidEmail'));
      return;
    }
    if (!jobDescription.trim()) {
      setError(t('canvas.errorNoJob'));
      return;
    }
    if (!file && !rawText.trim()) {
      setError(t('canvas.errorNoResume'));
      return;
    }

    setIsGenerating(true);
    setError(null);
    setShowTimeoutRecovery(false);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timeoutId = setTimeout(() => {
      controller.abort();
      setShowTimeoutRecovery(true);
      setError('A geração demorou muito para responder. Você pode tentar novamente ou pedir ajuda pelo WhatsApp.');
    }, 120000);

    trackEvent('cv_optimization_started', {
      sourceMode,
      language: targetLanguage,
      template: selectedTemplate,
      jobDescriptionLength: jobDescription.length,
      rawTextLength: rawText.length,
    });

    try {
      const formData = new FormData();
      if (file) formData.append('file', file);
      if (rawText.trim()) formData.append('rawText', rawText);
      formData.append('email', email);
      formData.append('jobDescription', jobDescription);
      formData.append('targetLanguage', targetLanguage);
      formData.append('selectedTemplate', selectedTemplate);
      formData.append('consentGiven', 'true');

      // Chamada para o novo endpoint público
      const { data } = await api.post<PublicGenerateResponse>('/resumes/public/generate', formData, {
        signal: controller.signal,
      });
      
      setResumeId(data.resumeId);
      setPreviewData(data.previewData);
      setAnalysisData(data.analysis ?? null);
      setPublicEditToken(data.publicEditToken ?? null);

      trackEvent('cv_optimization_success', {
        resumeId: data.resumeId,
        atsScore: data.analysis?.alignmentScore ?? null,
      });

      setTimeout(() => {
        resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

      // Persiste o estado gerado no localStorage (24h)
      // Impede que o usuário perca o currículo ao trocar de página, dar F5 ou ir ao MP
      try {
        const stateToSave: CanvasPersistedState = {
          email,
          resumeId: data.resumeId,
          publicEditToken: data.publicEditToken ?? '',
          previewData: data.previewData,
          analysisData: data.analysis ?? null,
          selectedTemplate,
          targetLanguage,
          jobDescription,
          savedAt: Date.now(),
        };
        localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(stateToSave));
      } catch {
        // localStorage cheio ou indisponível: ignora silenciosamente
      }
      
    } catch (err: unknown) {
      if (controller.signal.aborted) {
        return;
      }
      const apiError = toApiError(err);
      const originalMessage = apiError.response?.data?.message || apiError.message || '';
      let friendlyMessage = t('canvas.errorGeneric');
      
      if (
        apiError.response?.status === 429 ||
        originalMessage.includes('ThrottlerException') ||
        originalMessage.toLowerCase().includes('too many requests')
      ) {
        friendlyMessage = t('canvas.errorThrottle');
        addToast(friendlyMessage, 'error');
      } else if (apiError.response?.status === 401 || apiError.response?.status === 403) {
        friendlyMessage = t('canvas.sessionExpiredDesc');
        setSessionExpired(true);
      } else if (originalMessage) {
        friendlyMessage = originalMessage;
      }
      setError(friendlyMessage);

      trackEvent('cv_optimization_failed', {
        errorMessage: friendlyMessage,
        statusCode: apiError.response?.status ?? null,
      });
    } finally {
      clearTimeout(timeoutId);
      setIsGenerating(false);
    }
  };



  const handleFileChange = (newFile: File | null) => {
    if (newFile) {
      // Size validation: 5MB limit
      if (newFile.size > 5 * 1024 * 1024) {
        addToast('O currículo deve ter no máximo 5MB.', 'error');
        setFile(null);
        setFileName(null);
        return;
      }
      // Format validation: pdf, doc, docx
      const validExtensions = ['.pdf', '.doc', '.docx'];
      const fileExtension = newFile.name.substring(newFile.name.lastIndexOf('.')).toLowerCase();
      if (!validExtensions.includes(fileExtension)) {
        addToast('Formato inválido. Envie um arquivo PDF ou Word (.doc, .docx).', 'error');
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
    }
  };

  const handleStartCheckout = async () => {
    if (!email || !resumeId || !publicEditToken) return;
    setIsCheckoutProcessing(true);
    setCouponError(null);

    const utmSource = (typeof window !== 'undefined' ? sessionStorage.getItem('utm_source') : null) || undefined;
    const utmMedium = (typeof window !== 'undefined' ? sessionStorage.getItem('utm_medium') : null) || undefined;
    const utmCampaign = (typeof window !== 'undefined' ? sessionStorage.getItem('utm_campaign') : null) || undefined;

    const activeCoupon = couponCode.trim() || undefined;

    if (activeCoupon) {
      trackEvent('coupon_applied', {
        coupon: activeCoupon,
        resumeId,
      });
    }

    try {
      const data = await billingService.createPublicCheckout(
        email,
        resumeId,
        publicEditToken,
        '/canvas',
        utmSource,
        utmMedium,
        utmCampaign,
        activeCoupon,
      );

      if (data.orderId) {
        // Persiste o orderId no localStorage ANTES do redirect (para o banner de recuperação)
        localStorage.setItem(PENDING_ORDER_KEY, data.orderId);
      }

      // Se o initPoint for uma URL interna (cupom de gratuidade: redireciona para /pedido/...)
      const isInternalRedirect =
        data.initPoint.startsWith('/') ||
        (typeof window !== 'undefined' && data.initPoint.startsWith(window.location.origin));

      // Track checkout start success
      trackEvent('checkout_started', {
        resumeId,
        orderId: data.orderId ?? null,
        utmSource,
        utmMedium,
        utmCampaign,
        coupon: activeCoupon,
        isFree: isInternalRedirect,
        minutesInvested,
      });

      if (isInternalRedirect) {
        if (activeCoupon) {
          trackEvent('coupon_success', {
            coupon: activeCoupon,
            resumeId,
          });
        }
        // Cupom válido: entrega iniciada, redireciona para a página de status do pedido
        const path = data.initPoint.startsWith('/')
          ? data.initPoint
          : data.initPoint.replace(window.location.origin, '');
        router.push(path);
        return;
      }

      // Redireciona para o Mercado Pago normalmente
      if (checkoutFallbackRef.current !== null) {
        clearTimeout(checkoutFallbackRef.current);
      }
      window.location.href = data.initPoint;
      checkoutFallbackRef.current = setTimeout(() => {
        checkoutFallbackRef.current = null;
        setIsCheckoutProcessing(false);
      }, 8000);
    } catch (err: unknown) {
      const apiError = toApiError(err);
      const errorMessage = apiError.response?.data?.message || 'Cupom inválido ou erro ao processar.';

      if (activeCoupon) {
        trackEvent('coupon_failed', {
          coupon: activeCoupon,
          resumeId,
          errorMessage,
        });
      }

      if (isExpiredPublicRecoveryError(err) || apiError.response?.status === 401 || apiError.response?.status === 403) {
        clearExpiredRecoveryState();
        setSessionExpired(true);
        setError('Sua sessão expirou. Gere novamente seu currículo — leva cerca de 2 minutos.');
      } else if (activeCoupon) {
        // Se havia um cupom, exibe o erro no campo de cupom
        setCouponError(errorMessage);
      } else {
        alert(apiError.response?.data?.message || 'Erro ao abrir pagamento.');
      }
      setIsCheckoutProcessing(false);
    }
  };


  const handleDismissPendingOrder = () => {
    localStorage.removeItem(PENDING_ORDER_KEY);
    setPendingOrderId(null);
  };

  // Descarta o currículo gerado e volta para o formulário inicial
  const handleStartOver = () => {
    localStorage.removeItem(CANVAS_STATE_KEY);
    localStorage.removeItem(PENDING_ORDER_KEY);
    setResumeId(null);
    setPreviewData(null);
    setAnalysisData(null);
    setPublicEditToken(null);
    setRestoredFromCache(false);
    setPendingOrderId(null);
    setEmail('');
  };

  const renderCTAs = () => (
    <div className="space-y-4 pt-1">

      {/* ── ZONA DE DECISÃO ── */}
      <div className="space-y-4">
        {/* 1. TEXTOS DE AÇÃO & PROMOÇÃO */}
        <div className="text-center space-y-1">
          <p className="text-sm font-bold text-foreground flex items-center justify-center gap-1.5">
            <Lock size={12} className="text-brand" /> 
            Seu currículo está {analysisData?.alignmentScore ?? 0}% alinhado com a vaga
          </p>
          <p className="text-[11px] text-muted-foreground max-w-xs mx-auto leading-relaxed">
            Baixe a versão final em PDF e Word, com o relatório completo.
          </p>
        </div>

        {/* 2. CTA (BOTÃO DE CHECKOUT) */}
        <Button
          variant={couponCode.trim() ? 'outline' : 'brand'}
          size="lg"
          className={`w-full h-13 text-sm font-bold shadow-lg transition-all duration-300 ${
            couponCode.trim()
              ? 'border-brand/50 text-brand hover:bg-brand/5 shadow-brand/10'
              : 'shadow-brand/25 hover:shadow-brand/40 hover:scale-[1.01]'
          } ${highlightCTA ? 'scale-[1.03] shadow-brand/50 ring-2 ring-brand ring-offset-2 ring-offset-background' : ''}`}
          onClick={handleStartCheckout}
          disabled={isCheckoutProcessing}
          id="checkout-btn"
        >
          {isCheckoutProcessing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <FileText size={16} className="mr-2 shrink-0" />
          )}
          {isCheckoutProcessing
            ? (couponCode.trim() ? 'Processando cupom...' : 'Preparando pagamento...')
            : (couponCode.trim()
                ? 'Gerar com cupom — Grátis'
                : (
                  <span className="flex items-center justify-center gap-1.5 flex-wrap">
                    <span>Baixar PDF, DOCX e Relatório —</span>
                    <span className="line-through opacity-50 font-normal">{formatCurrency(microSaasPrice * 2)}</span>
                    <span className="text-white dark:text-foreground">{formatCurrency(microSaasPrice)}</span>
                  </span>
                ))}
        </Button>

        {/* 3. ELEMENTOS DE CONFIANÇA CONSOLIDADOS */}
        {!couponCode.trim() && (
          <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60">
            <div className="flex items-center gap-1.5 text-[11px]">
              <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
              <span>Pagamento seguro via <strong>Mercado Pago</strong></span>
              <img 
                src="/mercado-pago/SVGs/MP_RGB_HANDSHAKE_color_horizontal.svg" 
                alt="Mercado Pago" 
                className="h-4 object-contain select-none opacity-90 dark:brightness-125" 
              />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground/50">
              <span>Pix ou Cartão</span>
              <span>·</span>
              <span>Acesso vitalício</span>
              <span>·</span>
              <span>Garantia de 7 dias</span>
            </div>
          </div>
        )}

        {/* 4. CUPOM */}
        {!showCouponInput ? (
          <div className="flex justify-center pt-0.5">
            <button
              type="button"
              onClick={() => setShowCouponInput(true)}
              className="text-[11px] text-muted-foreground/50 hover:text-muted-foreground transition-colors underline underline-offset-2"
            >
              Possui um cupom?
            </button>
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in-95 duration-200">
            <div className="relative group">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Ticket size={14} className="text-muted-foreground/40 group-focus-within:text-brand transition-colors" />
              </div>
              <Input
                id="coupon-code-input"
                type="text"
                placeholder="CÓDIGO DO CUPOM"
                value={couponCode}
                className="h-10 pl-9 pr-9 text-[11px] font-medium text-center uppercase tracking-wider bg-surface/50 border-border/40 hover:border-border/80 focus-visible:ring-1 focus-visible:ring-brand/30 focus-visible:border-brand/50 transition-all rounded-xl placeholder:text-muted-foreground/30 shadow-sm"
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
                className="absolute inset-y-0 right-1 flex items-center justify-center w-8 text-muted-foreground/40 hover:text-foreground transition-colors rounded-r-xl"
                aria-label="Cancelar cupom"
              >
                <X size={14} />
              </button>
            </div>
            {couponError && (
              <p className="mt-1.5 text-[11px] text-destructive flex items-center justify-center gap-1 animate-in slide-in-from-top-1">
                <AlertCircle size={11} className="shrink-0" />
                {couponError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* ── 6. DISCRETO ESCAPE (ISOLADO E NO FINAL) ── */}
      <div className="pt-8 pb-1 flex justify-center">
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Tem certeza? Isso descartará o currículo gerado e você precisará gerar um novo.')) {
              handleStartOver();
            }
          }}
          className="text-[9px] text-muted-foreground/25 hover:text-muted-foreground/40 transition-colors font-normal"
        >
          Descartar e começar do zero
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[54%_1fr] xl:grid-cols-[56%_1fr] lg:gap-8 xl:gap-10" ref={resultsTopRef}>
      {/* Left Column: Form or ATS Score */}
      <div className="flex flex-col gap-6 order-1 lg:order-none">
        {sessionExpired ? (
          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-center space-y-4">
            <AlertCircle className="mx-auto h-12 w-12 text-destructive animate-pulse" />
            <h3 className="text-lg font-bold text-foreground">{t('canvas.sessionExpired')}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t('canvas.sessionExpiredDesc')}
            </p>
            <Button
              variant="brand"
              className="w-full h-11 cursor-pointer"
              onClick={() => {
                setSessionExpired(false);
                handleStartOver();
              }}
            >
              {t('canvas.regenerate')}
            </Button>
          </div>
        ) : !previewData ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full">
            <div className="mb-5 space-y-1">
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                {t('canvas.pageTitle')}
              </h1>
              <p className="text-base font-medium text-muted-foreground">
                {t('canvas.pageSubtitle')}
              </p>
            </div>

            <GuidedHeroForm
              jobDescription={jobDescription}
              rawText={rawText}
              sourceMode={sourceMode}
              fileName={fileName}
              onJobDescriptionChange={setJobDescription}
              onRawTextChange={setRawText}
              onTargetLanguageChange={(lang) => {
                setTargetLanguage(lang);
                trackEvent('language_changed', { language: lang });
              }}
              onTemplateChange={(template) => {
                setSelectedTemplate(template);
                trackEvent('template_changed', { template });
              }}
              onSourceModeChange={(mode) => {
                setSourceMode(mode);
                trackEvent('cv_source_selected', { mode });
              }}
              onFileChange={handleFileChange}
              isFlat
              emailNode={
                <div className="space-y-2 pt-1">
                  <Label htmlFor="email" className="text-sm font-bold text-foreground flex items-center gap-2">
                    {t('canvas.emailLabel')}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('canvas.emailPlaceholder')}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    className={`h-12 rounded-xl border border-border bg-background px-4 text-sm transition-all placeholder:text-muted-foreground/60 hover:border-border/80 focus:border-brand focus:ring-2 focus:ring-brand/30 ${!emailValido && email.length > 0 ? 'border-red-500/50' : ''}`}
                  />
                  <div className="text-center">
                    <p className="text-[11px] text-muted-foreground/60">
                      {t('canvas.privacyConsent')}{' '}
                      <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="underline hover:text-muted-foreground transition-colors">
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
                <p className="text-sm font-medium text-destructive">{error}</p>
              </div>
            )}

            {showTimeoutRecovery && (
              <div className="mt-4 p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 text-center space-y-4">
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                  A geração está demorando mais do que o esperado devido à alta demanda em nossos servidores.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    variant="outline"
                    className="border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 cursor-pointer"
                    onClick={handleGenerate}
                  >
                    Tentar novamente
                  </Button>
                  <a
                    href={SUPPORT_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-10 px-4 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Fale conosco no WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in zoom-in-95 duration-500 w-full space-y-6">

            {analysisData ? (
              <div className="space-y-3">
                {/* Badge de estado restaurado do cache */}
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
                {/* Bloco 1: Compatibilidade com a vaga */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft"
                >
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">{t('canvas.compatibility')}</h3>
                  <div className="flex items-baseline gap-3 mb-2">
                    <motion.span
                      className="text-4xl font-extrabold tracking-tighter text-foreground"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                    >
                      {analysisData.alignmentScore}%
                    </motion.span>
                    <span className="text-xs font-medium text-muted-foreground">
                      {analysisData.alignmentScore >= 75
                        ? t('canvas.strongForJob')
                        : analysisData.alignmentScore >= 50
                          ? t('canvas.goodFit')
                          : t('canvas.needsAdjustments')}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted/50 overflow-hidden mb-4">
                    <motion.div
                      className="h-full rounded-full bg-brand"
                      initial={{ width: 0 }}
                      animate={{ width: `${analysisData.alignmentScore}%` }}
                      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                    />
                  </div>
                  {/* CTA inline no card de score */}
                  <Button
                    variant="brand"
                    size="lg"
                    className={`w-full h-12 text-sm font-bold shadow-lg transition-all duration-300 shadow-brand/25 hover:shadow-brand/40 hover:scale-[1.01] ${highlightCTA ? 'scale-[1.03] shadow-brand/50 ring-2 ring-brand ring-offset-2 ring-offset-background' : ''}`}
                    onClick={handleStartCheckout}
                    disabled={isCheckoutProcessing}
                    id="checkout-btn"
                  >
                    {isCheckoutProcessing ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <FileText size={16} className="mr-2 shrink-0" />
                    )}
                    {isCheckoutProcessing
                      ? t('canvas.preparingPayment')
                      : (
                        <span className="flex items-center justify-center gap-1.5 flex-wrap">
                          <span>{t('canvas.downloadBtnShort')} —</span>
                          <span className="line-through opacity-50 font-normal">{formatCurrency(microSaasPrice * 2)}</span>
                          <span className="text-white dark:text-foreground">{formatCurrency(microSaasPrice)}</span>
                        </span>
                      )}
                  </Button>
                  {/* Cupom inline */}
                  {!showCouponInput ? (
                    <div className="flex justify-end pt-1.5">
                      <button
                        type="button"
                        onClick={() => setShowCouponInput(true)}
                        className="text-[10px] text-muted-foreground/50 hover:text-muted-foreground transition-colors"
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
                </motion.div>

                {/* Bloco 2: O que foi melhorado */}
                <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft">
                  <h3 className="text-base font-medium tracking-tight text-foreground mb-3">{t('canvas.whatImproved')}</h3>
                  <div className="space-y-2">
                    {/* Primeiro item: visível com conteúdo real */}
                    {analysisData.improvements.length > 0 && (
                      <div className="flex items-start gap-3">
                        <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground">{analysisData.improvements[0].title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{analysisData.improvements[0].description}</p>
                        </div>
                      </div>
                    )}
                    {/* Itens bloqueados colapsados em uma única linha */}
                    {analysisData.improvements.length > 1 && (
                      <div 
                        className="flex items-center gap-2.5 pt-2 cursor-pointer group"
                        onClick={focusUnlockCTA}
                      >
                        <Lock size={12} className="text-muted-foreground/40 shrink-0 group-hover:text-brand/70 transition-colors" />
                        <p className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                          {t('canvas.blockedImprovements', { count: analysisData.improvements.length - 1 })}
                        </p>
                        <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground/70 shrink-0 ml-auto">
                          <Lock size={10} /> Pro
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bloco 3: Palavras-chave incorporadas */}
                {(() => {
                  const skills = Array.isArray((previewData as Record<string, unknown>)?.skills)
                    ? ((previewData as Record<string, unknown>).skills as { group: string; items: string[] }[])
                    : [];
                  const allKeywords = skills.flatMap((g) => g.items ?? []);
                  const visibleKeywords = allKeywords.slice(0, 3);
                  const remainingCount = Math.max(0, allKeywords.length - 3);

                  if (visibleKeywords.length === 0) return null;

                  return (
                    <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft">
                      <h3 className="text-base font-medium tracking-tight text-foreground mb-3">{t('canvas.keywordsIncorporated')}</h3>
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
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {t('canvas.keywordsInReport', { count: allKeywords.length })}
                      </p>
                    </div>
                  );
                })()}

                {/* Bloco 4: Relatório completo bloqueado */}
                <div className="rounded-2xl border border-border/40 bg-surface/50 p-4 shadow-soft">
                  <h3 className="text-base font-medium tracking-tight text-foreground mb-3">{t('canvas.fullReport')}</h3>

                  {/* Frase-resumo consolidada de itens bloqueados */}
                  {(() => {
                    const blockedImprovementsCount = Math.max(0, analysisData.improvements.length - 1);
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
                  {/* Mostra 1 ponto forte visível como teaser */}
                  {analysisData.strengths.length > 0 && (
                    <div className="mb-3 flex items-start gap-3 rounded-xl border border-green-500/15 bg-green-500/5 px-4 py-2">
                      <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground leading-relaxed">{analysisData.strengths[0]}</p>
                      </div>
                    </div>
                  )}
                  {/* Itens bloqueados — resumo compacto inline */}
                  {(() => {
                    const skills = Array.isArray((previewData as Record<string, unknown>)?.skills)
                      ? ((previewData as Record<string, unknown>).skills as { items: string[] }[]).flatMap(g => g.items ?? [])
                      : [];
                    const hiddenKeywords = Math.max(0, skills.length - 3);

                    const parts: string[] = [];
                    if (analysisData.strengths.length > 1) {
                      parts.push(t('canvas.strengthsCount', { count: analysisData.strengths.length - 1 }));
                    }
                    if (analysisData.attentionPoints.length > 0) {
                      parts.push(t('canvas.attentionPointsCount', { count: analysisData.attentionPoints.length }));
                    }
                    if (analysisData.recommendations.length > 0) {
                      parts.push(t('canvas.recommendationsCount', { count: analysisData.recommendations.length }));
                    }
                    if (hiddenKeywords > 0) {
                      parts.push(t('canvas.termsCount', { count: hiddenKeywords }));
                    }

                    if (parts.length === 0) return null;

                    return (
                      <div 
                        className="flex items-center gap-2.5 cursor-pointer group"
                        onClick={focusUnlockCTA}
                      >
                        <Lock size={12} className="text-muted-foreground/40 shrink-0 group-hover:text-brand/70 transition-colors" />
                        <p className="text-[11px] text-muted-foreground group-hover:text-foreground transition-colors">
                          {parts.join(' · ')}
                        </p>
                        <span className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground/70 shrink-0 ml-auto">
                          <Lock size={10} /> Pro
                        </span>
                      </div>
                    );
                  })()}
                </div>

                {/* CTA Desktop movido para abaixo do preview na coluna direita */}
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center">
                <p className="text-muted-foreground">{t('canvas.processingAnalysis')}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Column: Preview */}
      <div className="order-2 w-full min-w-0 lg:order-none z-10 lg:sticky lg:top-4 lg:self-start">
        {!previewData && !isGenerating ? (
          <div className="space-y-3">
            <SkeletonPreview 
              jobDescription={jobDescription} 
              hasResume={sourceMode === 'rawText' ? rawText.trim().length > 0 : !!fileName}
              rawText={rawText}
              fileName={fileName}
              file={file}
            />
            
            <TemplatePickerModal
              open={templatePickerOpen}
              onOpenChange={setTemplatePickerOpen}
              selectedTemplate={selectedTemplate}
              onSelect={setSelectedTemplate}
            />

            <LanguagePickerModal
              open={languagePickerOpen}
              onOpenChange={setLanguagePickerOpen}
              selectedLanguage={targetLanguage}
              onSelect={setTargetLanguage}
            />

            <div>
              {/* Settings: Language + Template */}
              <div className="pb-3">
                <button
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors mx-auto sm:mx-0"
                >
                  <Settings className="h-3.5 w-3.5" />
                  {t('canvas.customizeSettings')}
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
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                            {t('canvas.language')}
                          </label>
                          <button
                            type="button"
                            onClick={() => setLanguagePickerOpen(true)}
                            className="flex h-9 w-full items-center gap-3 rounded-md border border-border bg-white/[0.02] px-3 text-left transition-all hover:border-brand/40 hover:bg-brand/5"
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
                          <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                            {t('canvas.template')}
                          </label>
                          <button
                            type="button"
                            onClick={() => setTemplatePickerOpen(true)}
                            className="flex h-9 w-full items-center gap-3 rounded-md border border-border bg-white/[0.02] px-3 text-left transition-all hover:border-brand/40 hover:bg-brand/5"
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

              <div className="mb-3 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 text-[11px] font-medium text-muted-foreground/70">
                <span className="flex items-center gap-1.5"><span className="text-emerald-500">✓</span> {t('canvas.noSignup')}</span>
                <span className="hidden sm:inline opacity-30">|</span>
                <span className="flex items-center gap-1.5"><span className="text-emerald-500">✓</span> {t('canvas.fastResult')}</span>
                <span className="hidden sm:inline opacity-30">|</span>
                <span className="flex items-center gap-1.5"><span className="text-emerald-500">✓</span> {t('canvas.payOnlyIfWant')}</span>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!mounted || !canSubmit || isGenerating}
                className="h-14 w-full rounded-xl text-[13px] font-bold uppercase tracking-[0.1em] shadow-lg shadow-brand/20 transition-all hover:shadow-brand/40 disabled:opacity-50 disabled:shadow-none text-zinc-900 dark:text-zinc-950"
                variant="brand"
              >
                {isGenerating ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>{t('canvas.generating')}</span>
                  </div>
                ) : (
                  <span>{t('canvas.generateBtn')}</span>
                )}
              </Button>
            </div>
          </div>
        ) : isGenerating ? (
          <GeneratingSteps />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="lg:max-h-[620px] overflow-y-auto rounded-xl scrollbar-thin scrollbar-thumb-border/50 scrollbar-track-transparent">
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
                  } catch (err: unknown) {
                    console.error('Failed to save selected template publicly:', err);
                    const apiError = toApiError(err);
                    if (apiError.response?.status === 401 || apiError.response?.status === 403) {
                      clearExpiredRecoveryState();
                      setSessionExpired(true);
                      setError(t('canvas.sessionExpired') + '. ' + t('canvas.sessionExpiredDesc'));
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
                } catch (err: unknown) {
                  console.error('Failed to save edited resume publicly:', err);
                  const apiError = toApiError(err);
                  if (apiError.response?.status === 401 || apiError.response?.status === 403) {
                    clearExpiredRecoveryState();
                    setSessionExpired(true);
                    setError(t('canvas.sessionExpired') + '. ' + t('canvas.sessionExpiredDesc'));
                  } else {
                    alert(t('canvas.errorSaveServer'));
                  }
                }
              }
            }}
          />
            </div>
            {/* Trust indicators abaixo do preview (Desktop) */}
            <div className="hidden lg:flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60 pt-2">
              <div className="flex items-center gap-1.5 text-[11px]">
                <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
                <span>{t('canvas.securePayment')} <strong>Mercado Pago</strong></span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground/50">
                <span>{t('canvas.pixOrCard')}</span>
                <span>·</span>
                <span>{t('canvas.lifetimeAccess')}</span>
                <span>·</span>
                <span>{t('canvas.guarantee7days')}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CTA Mobile — trust indicators only (CTA is in the score card) */}
      {previewData && (
        <div className="order-3 lg:hidden mt-4 pt-4">
          <div className="flex flex-col items-center justify-center gap-1.5 text-muted-foreground/60">
            <div className="flex items-center gap-1.5 text-[11px]">
              <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
              <span>{t('canvas.securePayment')} <strong>Mercado Pago</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground/50">
              <span>{t('canvas.pixOrCard')}</span>
              <span>·</span>
              <span>{t('canvas.lifetimeAccess')}</span>
              <span>·</span>
              <span>{t('canvas.guarantee7days')}</span>
            </div>
          </div>
        </div>
      )}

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
              } catch (err: unknown) {
                console.error('Failed to save edited resume publicly:', err);
                const apiError = toApiError(err);
                if (apiError.response?.status === 401 || apiError.response?.status === 403) {
                  clearExpiredRecoveryState();
                  setSessionExpired(true);
                  setError(t('canvas.sessionExpired') + '. ' + t('canvas.sessionExpiredDesc'));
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

      {/* Modal: Ver vaga usada */}
      {isJobDescriptionModalOpen && jobDescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-sm animate-in zoom-in-95 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">{t('canvas.jobUsed')}</h2>
              <button
                type="button"
                onClick={() => setIsJobDescriptionModalOpen(false)}
                className="rounded-lg p-1.5 hover:bg-surface-hover transition-colors"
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
                className="w-full"
                onClick={() => setIsJobDescriptionModalOpen(false)}
              >
                {t('canvas.close')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Banner de pedido pendente — aparece se o usuário retornar ao canvas sem ter visitado /pedido */}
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
              className="rounded-lg p-1 text-amber-600/60 hover:text-amber-700 transition-colors shrink-0"
              aria-label="Dispensar"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Success Modal (fallback — normally user lands on /pedido) */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 mb-6">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">{t('canvas.paymentConfirmed')}</h2>
            <p className="text-sm text-muted-foreground mb-6">
              {t('canvas.paymentConfirmedDesc')}
            </p>
            <div className="bg-muted/30 border border-border/50 rounded-xl p-3 mb-6 font-medium text-foreground">
              {email}
            </div>
            <p className="text-xs text-muted-foreground mb-6">
              {t('canvas.checkInbox')}
            </p>
            <Button
              variant="brand"
              className="w-full h-12 font-bold text-sm"
              onClick={() => setIsSuccessModalOpen(false)}
            >
              {t('canvas.understood')}
            </Button>
          </div>
        </div>
      )}

      {/* Loading Session Overlay */}
      {isLoadingSession && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/90 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 text-center flex flex-col items-center">
            <Loader2 className="h-12 w-12 text-brand animate-spin mb-6" />
            <h2 className="text-xl font-bold mb-2">{t('canvas.recoveringSession')}</h2>
            <p className="text-sm text-muted-foreground mb-4">
              {t('canvas.recoveringSessionDesc')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
