'use client';

import { useCallback, useEffect, useState } from 'react';
import { appService } from '@/services/app.service';
import { AppConfigResponse } from '@/types';
import { BillingOffer, buildBillingOffers } from '@/lib/billing';

export function useBillingCatalog() {
  const [config, setConfig] = useState<AppConfigResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await appService.getConfig();
      setConfig(data);
    } catch (loadError) {
      console.error('Failed to load billing config', loadError);
      setError('Nao foi possivel carregar os pacotes de curriculos.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const offers: BillingOffer[] = buildBillingOffers(config?.billingPackages);

  return {
    config,
    offers,
    isLoading,
    error,
    reload: loadCatalog,
  };
}
