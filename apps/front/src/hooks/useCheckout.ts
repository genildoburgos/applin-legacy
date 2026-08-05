'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { billingService } from '@/services/billing.service';
import { trackEvent } from '@/lib/analytics';
import { getAttributionSnapshot, getLegacyUtmFields } from '@/lib/attribution';
import { useToastStore } from '@/store/toastStore';
import { useBillingRegion } from '@/hooks/useBillingRegion';
import type { BillingOfferCode } from '@/lib/billing';
import { CANVAS_STATE_KEY } from '@/components/canvas/resultTypes';

const PENDING_ORDER_KEY = 'applin_pending_order_id';

interface CanvasPersistedStateSlice {
  selectedOfferCode?: BillingOfferCode;
}

interface UseCheckoutOptions {
  email: string | null;
  resumeId: string | null;
  publicEditToken: string | null;
  language: string;
  analysisScore?: number | null;
  onSessionExpired: () => void;
}

interface UseCheckoutReturn {
  // State
  isProcessing: boolean;
  showCouponInput: boolean;
  couponCode: string;
  couponError: string | null;
  pendingOrderId: string | null;
  selectedOfferCode: BillingOfferCode;

  // Actions
  selectOffer: (code: 'COMPLETE' | 'PDF_ONLY') => void;
  setCouponCode: (code: string) => void;
  setShowCouponInput: (show: boolean) => void;
  clearCouponError: () => void;
  startCheckout: () => Promise<void>;
  dismissPendingOrder: () => void;
  initPendingOrder: () => void;
}

/**
 * Encapsulates all checkout state and side effects for the canvas result flow.
 * Keeps ResultFlow focused on layout/reveal and delegates billing logic here.
 */
export function useCheckout({
  email,
  resumeId,
  publicEditToken,
  language,
  analysisScore,
  onSessionExpired,
}: UseCheckoutOptions): UseCheckoutReturn {
  const router = useRouter();
  const billingRegion = useBillingRegion();
  const addToast = useToastStore((state) => state.addToast);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showCouponInput, setShowCouponInputState] = useState(false);
  const [couponCode, setCouponCodeState] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [selectedOfferCode, setSelectedOfferCode] = useState<BillingOfferCode>('COMPLETE');

  // Fallback timer ref to re-enable button if MP/Stripe redirect stalls
  const fallbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Public Actions ──────────────────────────────────────────────────────────

  const selectOffer = useCallback((code: 'COMPLETE' | 'PDF_ONLY') => {
    setSelectedOfferCode(code);

    // Reset coupon when switching to PDF_ONLY — coupon not applicable there
    if (code === 'PDF_ONLY') {
      setShowCouponInputState(false);
      setCouponCodeState('');
      setCouponError(null);
    }

    if (code === 'PDF_ONLY') {
      trackEvent('click_pdf_990', { resumeId });
    } else {
      trackEvent('click_complete_1900', { resumeId });
    }

    trackEvent('offer_selected', {
      resumeId,
      offerCode: code,
      atsScore: analysisScore ?? null,
    });

    // Persist selection to localStorage so it survives MP redirect round-trip
    try {
      const saved = localStorage.getItem(CANVAS_STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CanvasPersistedStateSlice;
        parsed.selectedOfferCode = code;
        localStorage.setItem(CANVAS_STATE_KEY, JSON.stringify(parsed));
      }
    } catch {
      // non-critical
    }
  }, [resumeId, analysisScore]);

  const setCouponCode = useCallback((code: string) => {
    setCouponCodeState(code);
  }, []);

  const setShowCouponInput = useCallback((show: boolean) => {
    setShowCouponInputState(show);
    if (!show) {
      setCouponCodeState('');
      setCouponError(null);
    }
  }, []);

  const clearCouponError = useCallback(() => {
    setCouponError(null);
  }, []);

  const dismissPendingOrder = useCallback(() => {
    localStorage.removeItem(PENDING_ORDER_KEY);
    setPendingOrderId(null);
  }, []);

  /** Call on mount to restore a pending orderId from localStorage */
  const initPendingOrder = useCallback(() => {
    const saved = localStorage.getItem(PENDING_ORDER_KEY);
    if (saved) setPendingOrderId(saved);

    const savedCanvasState = localStorage.getItem(CANVAS_STATE_KEY);
    if (!savedCanvasState) return;

    try {
      const parsed = JSON.parse(savedCanvasState) as CanvasPersistedStateSlice;
      if (parsed.selectedOfferCode === 'PDF_ONLY' || parsed.selectedOfferCode === 'COMPLETE') {
        setSelectedOfferCode(parsed.selectedOfferCode);
      }
    } catch {
      // non-critical
    }
  }, []);

  const startCheckout = useCallback(async () => {
    if (!email || !resumeId || !publicEditToken) return;
    setIsProcessing(true);
    setCouponError(null);

    const attribution = getAttributionSnapshot();
    const { utmSource, utmMedium, utmCampaign } = getLegacyUtmFields(attribution);
    const activeCoupon = couponCode.trim() || undefined;

    if (activeCoupon) {
      trackEvent('coupon_applied', { coupon: activeCoupon, resumeId });
    }

    try {
      trackEvent('payment_started', {
        resumeId,
        offerCode: selectedOfferCode,
        billingRegion,
        coupon: activeCoupon ?? null,
        atsScore: analysisScore ?? null,
      });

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
        language,
        attribution,
        undefined,
        selectedOfferCode,
      );

      if (data.orderId) {
        localStorage.setItem(PENDING_ORDER_KEY, data.orderId);
        setPendingOrderId(data.orderId);
      }

      const isInternalRedirect =
        data.initPoint.startsWith('/') ||
        (typeof window !== 'undefined' &&
          data.initPoint.startsWith(window.location.origin));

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
        coupon: activeCoupon ?? null,
        isFree: isInternalRedirect,
        atsScore: analysisScore ?? null,
        offerCode: selectedOfferCode,
      });

      if (selectedOfferCode === 'PDF_ONLY') {
        trackEvent('checkout_started_pdf_990', { resumeId, orderId: data.orderId ?? null });
      } else {
        trackEvent('checkout_started_complete_1900', { resumeId, orderId: data.orderId ?? null });
      }

      if (isInternalRedirect) {
        if (activeCoupon) {
          trackEvent('coupon_success', { coupon: activeCoupon, resumeId });
        }
        const path = data.initPoint.startsWith('/')
          ? data.initPoint
          : data.initPoint.replace(window.location.origin, '');
        router.push(path);
        return;
      }

      // External payment provider redirect — set fallback to re-enable button
      if (fallbackTimerRef.current !== null) {
        clearTimeout(fallbackTimerRef.current);
      }
      window.location.href = data.initPoint;
      fallbackTimerRef.current = setTimeout(() => {
        fallbackTimerRef.current = null;
        setIsProcessing(false);
      }, 8000);
    } catch (err) {
      const errorObj = err as {
        response?: { status?: number; data?: { message?: string } };
        message?: string;
      };
      const errorMessage =
        errorObj.response?.data?.message ||
        errorObj.message ||
        'Erro de conexão. Tente novamente.';

      if (activeCoupon) {
        trackEvent('coupon_failed', { coupon: activeCoupon, resumeId, errorMessage });
      }

      if (
        errorObj.response?.status === 401 ||
        errorObj.response?.status === 403
      ) {
        localStorage.removeItem(CANVAS_STATE_KEY);
        onSessionExpired();
      } else if (activeCoupon && errorObj.response?.status !== undefined) {
        setCouponError(errorMessage);
        setIsProcessing(false);
      } else {
        addToast(errorMessage, 'error');
        setIsProcessing(false);
      }
    }
  }, [
    email,
    resumeId,
    publicEditToken,
    couponCode,
    billingRegion,
    language,
    selectedOfferCode,
    analysisScore,
    router,
    addToast,
    onSessionExpired,
  ]);

  return {
    isProcessing,
    showCouponInput,
    couponCode,
    couponError,
    pendingOrderId,
    selectedOfferCode,
    selectOffer,
    setCouponCode,
    setShowCouponInput,
    clearCouponError,
    startCheckout,
    dismissPendingOrder,
    initPendingOrder,
  };
}
