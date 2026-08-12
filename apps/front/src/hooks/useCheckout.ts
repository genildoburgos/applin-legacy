'use client';

import { useCallback } from 'react';
import type { BillingOfferCode } from '@/lib/billing';
import type { CheckoutResponse } from '@/types';
import { useCheckoutTracker } from '@/hooks/useCheckoutTracker';

export const PENDING_ORDER_KEY = 'applin_pending_order_id';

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

  // Actions
  setCouponCode: (code: string) => void;
  setShowCouponInput: (show: boolean) => void;
  clearCouponError: () => void;
  startCheckout: (offerCode: Extract<BillingOfferCode, 'COMPLETE' | 'PDF_ONLY'>) => Promise<CheckoutResponse | undefined>;
  dismissPendingOrder: () => void;
  initPendingOrder: () => void;
}

/**
 * Encapsulates checkout state and delegates faturamento/polling to useCheckoutTracker.
 */
export function useCheckout({
  email,
  resumeId,
  publicEditToken,
  language,
  analysisScore,
  onSessionExpired,
}: UseCheckoutOptions): UseCheckoutReturn {
  const tracker = useCheckoutTracker({
    email,
    resumeId,
    publicEditToken,
    language,
    analysisScore,
    onSessionExpired,
    origin: 'result',
  });

  const clearCouponError = useCallback(() => {
    tracker.setCouponError(null);
  }, [tracker]);

  const initPendingOrder = useCallback(() => {
    // Handled internally by useCheckoutTracker mount effect
  }, []);

  return {
    isProcessing:
      tracker.status === 'creating' ||
      tracker.status === 'waiting' ||
      tracker.status === 'processing',
    showCouponInput: tracker.showCouponInput,
    couponCode: tracker.couponCode,
    couponError: tracker.couponError,
    pendingOrderId: tracker.pendingOrderId,
    setCouponCode: tracker.setCouponCode,
    setShowCouponInput: tracker.setShowCouponInput,
    clearCouponError,
    startCheckout: tracker.startCheckoutFlow,
    dismissPendingOrder: tracker.resetTracker,
    initPendingOrder,
  };
}
