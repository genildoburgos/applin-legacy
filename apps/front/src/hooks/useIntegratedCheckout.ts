'use client';

import { useCallback, useState } from 'react';
import { billingService } from '@/services/billing.service';
import { toast } from '@/store/toastStore';
import { trackEvent } from '@/lib/analytics';

interface StartCheckoutOptions {
  source?: string;
  returnUrl?: string;
}

export function useIntegratedCheckout() {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [preferenceId, setPreferenceId] = useState<string | null>(null);
  const [isProcessingPackage, setIsProcessingPackage] = useState<string | null>(null);

  const startCheckout = useCallback(async (packageId: string, options?: StartCheckoutOptions) => {
    setIsProcessingPackage(packageId);
    trackEvent('checkout_started', {
      packageId,
      source: options?.source ?? 'unknown',
      mode: 'embedded',
    });

    try {
      const fallbackReturn = `${window.location.pathname}${window.location.search}`;
      const { initPoint, preferenceId: checkoutPreferenceId } = await billingService.createCheckout(
        packageId,
        options?.returnUrl ?? fallbackReturn,
      );

      setCheckoutUrl(initPoint);
      setPreferenceId(checkoutPreferenceId);
      setIsCheckoutOpen(true);
    } catch (error) {
      console.error('Checkout failed', error);
      toast.error('Falha ao iniciar checkout. Tente novamente.');
    } finally {
      setIsProcessingPackage(null);
    }
  }, []);

  return {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  };
}
