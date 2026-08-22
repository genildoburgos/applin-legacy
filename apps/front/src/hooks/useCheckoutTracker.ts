import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { billingService } from '@/services/billing.service';
import { trackEvent } from '@/lib/analytics';
import { getAttributionSnapshot, getLegacyUtmFields } from '@/lib/attribution';
import { useToastStore } from '@/store/toastStore';
import { useBillingRegion } from '@/hooks/useBillingRegion';
import type { BillingOfferCode } from '@/lib/billing';
import type { PlanId } from '@/features/canvas/domain';

export const PENDING_ORDER_KEY = 'applin_pending_order_id';

export type CheckoutStatus =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'popup_blocked'
  | 'processing'
  | 'completed'
  | 'error'
  | 'expired';

export type CheckoutFailureReason = 'delivery' | 'network' | 'payment' | null;

interface UseCheckoutTrackerOptions {
  email: string | null;
  resumeId: string | null;
  publicEditToken: string | null;
  language: string;
  analysisScore?: number | null;
  onSessionExpired?: () => void;
  origin: 'canvas' | 'result';
}

export function useCheckoutTracker({
  email,
  resumeId,
  publicEditToken,
  language,
  analysisScore,
  onSessionExpired,
  origin,
}: UseCheckoutTrackerOptions) {
  const router = useRouter();
  const billingRegion = useBillingRegion();
  const addToast = useToastStore((state) => state.addToast);

  const [status, setStatus] = useState<CheckoutStatus>('idle');
  const [failureReason, setFailureReason] = useState<CheckoutFailureReason>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [paymentUrl, setPaymentUrl] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [showCouponInput, setShowCouponInput] = useState(false);

  const pollingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const consecutiveErrorsRef = useRef(0);
  const trackingActiveRef = useRef(false);
  const paymentWindowRef = useRef<Window | null>(null);
  const activeTokenRef = useRef<string | null>(publicEditToken);

  // Sync token ref if option changes
  useEffect(() => {
    if (publicEditToken) {
      activeTokenRef.current = publicEditToken;
    }
  }, [publicEditToken]);

  // Stop polling helper
  const stopPolling = useCallback(() => {
    if (pollingTimerRef.current) {
      clearTimeout(pollingTimerRef.current);
      pollingTimerRef.current = null;
    }
    trackingActiveRef.current = false;
  }, []);

  // Poll progress helper
  const pollProgress = useCallback(async (orderId: string, token: string, currentInterval = 4000) => {
    if (!trackingActiveRef.current) return;

    // Check visibility state: if tab is hidden, slow down or pause polling
    if (typeof document !== 'undefined' && document.hidden) {
      // Tab is not visible, schedule next check in 15 seconds
      pollingTimerRef.current = setTimeout(() => pollProgress(orderId, token, currentInterval), 15000);
      return;
    }

    try {
      // Use the new progress endpoint with validation token header
      const data = await billingService.getOrderProgress(orderId, token);
      consecutiveErrorsRef.current = 0;

      const txStatus = data.status;
      const prodStatus = data.productStatus;

      if (txStatus === 'APPROVED_CREDITED') {
        if (prodStatus === 'READY') {
          // Complete! Stop polling, clear localStorage and redirect
          stopPolling();
          localStorage.removeItem(PENDING_ORDER_KEY);
          setStatus('completed');
          router.push(`/pedido/${orderId}`);
          return;
        } else {
          // Approved, but still generating
          setStatus('processing');
        }
      } else if (txStatus === 'CREDIT_FAILED' || txStatus === 'DELIVERY_FAILED' || txStatus === 'failure') {
        stopPolling();
        setFailureReason(txStatus === 'CREDIT_FAILED' || txStatus === 'DELIVERY_FAILED' ? 'delivery' : 'payment');
        setStatus('error');
        addToast(
          txStatus === 'CREDIT_FAILED' || txStatus === 'DELIVERY_FAILED'
            ? 'Pagamento confirmado, mas a geração ainda precisa ser concluída. Não faça outro pagamento.'
            : 'Pagamento recusado. Tente novamente ou use outro método.',
          'error',
        );
        return;
      } else if (txStatus === 'EXPIRED' || txStatus === 'PRICE_STALE') {
        stopPolling();
        localStorage.removeItem(PENDING_ORDER_KEY);
        setStatus('expired');
        addToast(
          txStatus === 'EXPIRED'
            ? 'A sessão de pagamento expirou. Selecione a oferta novamente.'
            : 'O preço da oferta foi atualizado. Selecione novamente.',
          'info'
        );
        return;
      } else if (txStatus === 'PROCESSING' && prodStatus === 'GENERATING') {
        // O pagamento já foi confirmado; agora os dados/arquivos estão sendo gerados.
        setStatus('processing');
      } else {
        // Ainda aguardando a confirmação do provedor
        setStatus((prev) => (prev === 'popup_blocked' ? 'popup_blocked' : 'waiting'));
      }

      // Adaptive Polling Backoff: Increase interval if polling goes on for long
      let nextInterval = currentInterval;
      if (currentInterval < 12000) {
        // Slowly back off up to 12s
        nextInterval = currentInterval + 500;
      }

      pollingTimerRef.current = setTimeout(() => pollProgress(orderId, token, nextInterval), nextInterval);
    } catch (err) {
      consecutiveErrorsRef.current += 1;
      console.error('Error fetching order progress:', err);

      // If we hit too many network errors, stop polling
      if (consecutiveErrorsRef.current >= 5) {
        stopPolling();
        setFailureReason('network');
        setStatus('error');
        addToast('Erro ao conectar ao servidor. Verifique sua conexão.', 'error');
        return;
      }

      pollingTimerRef.current = setTimeout(() => pollProgress(orderId, token, currentInterval), currentInterval);
    }
  }, [router, addToast, stopPolling]);

  // Start polling wrapper
  const startPolling = useCallback((orderId: string, token: string, isPopupBlocked = false) => {
    stopPolling();
    activeTokenRef.current = token;
    trackingActiveRef.current = true;
    consecutiveErrorsRef.current = 0;
    setStatus(isPopupBlocked ? 'popup_blocked' : 'waiting');
    pollProgress(orderId, token, 4000);
  }, [stopPolling, pollProgress]);

  // Visibility change listener: immediately trigger poll if tab becomes visible
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const handleVisibilityChange = () => {
      const currentToken = activeTokenRef.current;
      if (!document.hidden && trackingActiveRef.current && pendingOrderId && currentToken) {
        // Tab became visible again. Reset timer and poll immediately
        stopPolling();
        trackingActiveRef.current = true;
        pollProgress(pendingOrderId, currentToken, 4000);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [pendingOrderId, stopPolling, pollProgress]);

  // Start checkout flow action
  const startCheckoutFlow = useCallback(async (
    offerCode: BillingOfferCode,
    dynamicCredentials?: { email: string; resumeId: string; publicEditToken: string },
    planId?: PlanId,
  ) => {
    const activeEmail = dynamicCredentials?.email ?? email;
    const activeResumeId = dynamicCredentials?.resumeId ?? resumeId;
    const activeToken = dynamicCredentials?.publicEditToken ?? publicEditToken;

    if (!activeEmail || !activeResumeId || !activeToken) return;
    if (status === 'creating') return;

    setStatus('creating');
    setFailureReason(null);
    setCouponError(null);

    // 1. Synchronously open a new blank tab to bypass pop-up blocker
    let paymentWindow: Window | null = null;
    if (typeof window !== 'undefined') {
      paymentWindow = window.open('about:blank', '_blank');
      if (paymentWindow) {
        paymentWindow.opener = null; // Securing against reverse tabnabbing
        paymentWindowRef.current = paymentWindow;
      } else {
        setStatus('popup_blocked');
      }
    }

    const attribution = getAttributionSnapshot();
    const { utmSource, utmMedium, utmCampaign } = getLegacyUtmFields(attribution);
    const activeCoupon = offerCode === 'COMPLETE' ? couponCode.trim() || undefined : undefined;

    if (offerCode === 'PDF_ONLY') {
      setShowCouponInput(false);
      setCouponCode('');
      setCouponError(null);
    }

    // Analytics click event (Note: no payment_approved event is emitted here)
    trackEvent(offerCode === 'PDF_ONLY' ? 'click_pdf_990' : 'click_complete_1900', {
      resumeId: activeResumeId,
      offerCode,
      atsScore: analysisScore ?? null,
      origin,
    });

    if (activeCoupon) {
      trackEvent('coupon_applied', { coupon: activeCoupon, resumeId: activeResumeId });
    }

    try {
      trackEvent('payment_started', {
        resumeId: activeResumeId,
        offerCode,
        billingRegion,
        coupon: activeCoupon ?? null,
        atsScore: analysisScore ?? null,
        origin,
      });

      const data = await billingService.createPublicCheckout(
        activeEmail,
        activeResumeId,
        activeToken,
        '/canvas',
        utmSource,
        utmMedium,
        utmCampaign,
        activeCoupon,
        billingRegion,
        language,
        attribution,
        undefined,
        offerCode,
        planId,
      );

      if (data.orderId) {
        localStorage.setItem(PENDING_ORDER_KEY, data.orderId);
        setPendingOrderId(data.orderId);
      }

      const isInternalRedirect =
        data.initPoint.startsWith('/') ||
        (typeof window !== 'undefined' && data.initPoint.startsWith(window.location.origin));

      trackEvent('checkout_started', {
        resumeId: activeResumeId,
        orderId: data.orderId ?? null,
        utmSource,
        utmMedium,
        utmCampaign,
        coupon: activeCoupon ?? null,
        isFree: isInternalRedirect,
        atsScore: analysisScore ?? null,
        offerCode,
        origin,
      });

      if (isInternalRedirect) {
        if (activeCoupon) {
          trackEvent('coupon_success', { coupon: activeCoupon, resumeId: activeResumeId });
        }
        // If internal redirect (coupon bypass), close the blank tab and navigate internally
        if (paymentWindow) {
          paymentWindow.close();
        }
        const path = data.initPoint.startsWith('/')
          ? data.initPoint
          : data.initPoint.replace(window.location.origin, '');
        router.push(path);
        setStatus('idle');
        return;
      }

      setPaymentUrl(data.initPoint);

      let isBlocked = false;
      // 2. Safely load the payment gateway in the child tab using replace (so about:blank is not in history)
      if (paymentWindow && !paymentWindow.closed) {
        paymentWindow.location.replace(data.initPoint);
        setStatus('waiting');
      } else {
        setStatus('popup_blocked');
        isBlocked = true;
      }

      // Start polling
      if (data.orderId) {
        startPolling(data.orderId, activeToken, isBlocked);
      }
      return data;
    } catch (err) {
      // Close tab on failure
      if (paymentWindow) {
        paymentWindow.close();
      }

      const errorObj = err as {
        response?: { status?: number; data?: { message?: string } };
        message?: string;
      };
      const errorMessage =
        errorObj.response?.data?.message || errorObj.message || 'Erro de conexão. Tente novamente.';

      if (activeCoupon) {
        trackEvent('coupon_failed', { coupon: activeCoupon, resumeId: activeResumeId, errorMessage });
      }

      if (errorObj.response?.status === 401 || errorObj.response?.status === 403) {
        setStatus('error');
        if (onSessionExpired) {
          onSessionExpired();
        }
      } else if (activeCoupon && errorObj.response?.status !== undefined) {
        setCouponError(errorMessage);
        setStatus('idle');
      } else {
        addToast(errorMessage, 'error');
        setStatus('error');
      }
    }
  }, [
    email,
    resumeId,
    publicEditToken,
    couponCode,
    billingRegion,
    language,
    analysisScore,
    origin,
    router,
    startPolling,
    addToast,
    onSessionExpired,
    status,
  ]);

  // Re-open checkout in a new tab if popup blocked or closed
  const reopenCheckout = useCallback(() => {
    if (!paymentUrl) return;

    let paymentWindow: Window | null = null;
    if (typeof window !== 'undefined') {
      paymentWindow = window.open('about:blank', '_blank');
      if (paymentWindow) {
        paymentWindow.opener = null;
        paymentWindow.location.replace(paymentUrl);
        paymentWindowRef.current = paymentWindow;
        setStatus('waiting');
        const currentToken = activeTokenRef.current;
        if (pendingOrderId && currentToken) {
          startPolling(pendingOrderId, currentToken, false);
        }
      } else {
        addToast('Pop-up bloqueado. Libere as permissões de pop-up no navegador.', 'info');
      }
    }
  }, [paymentUrl, pendingOrderId, startPolling, addToast]);

  // Reset tracker state
  const resetTracker = useCallback(() => {
    stopPolling();
    setStatus('idle');
    setFailureReason(null);
    setPendingOrderId(null);
    setPaymentUrl(null);
    setCouponCode('');
    setCouponError(null);
    setShowCouponInput(false);
  }, [stopPolling]);

  // Auto-resume on mount if there is a pending order in localStorage
  useEffect(() => {
    const savedOrderId = localStorage.getItem(PENDING_ORDER_KEY);
    const currentToken = activeTokenRef.current;
    if (savedOrderId && currentToken) {
      setPendingOrderId(savedOrderId);
      startPolling(savedOrderId, currentToken);
    }
    return () => {
      stopPolling();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicEditToken]);

  return {
    status,
    failureReason,
    pendingOrderId,
    paymentUrl,
    couponCode,
    couponError,
    showCouponInput,
    setCouponCode,
    setShowCouponInput,
    setCouponError,
    startCheckoutFlow,
    reopenCheckout,
    resetTracker,
  };
}
