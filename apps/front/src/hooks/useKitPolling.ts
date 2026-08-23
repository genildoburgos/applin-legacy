import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

export interface KitMaterial {
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  generatedAt?: number | null;
  error?: string | null;
}

export interface KitSnapshot {
  kitId: string;
  planId: string;
  status: string;
  materials: Record<string, KitMaterial>;
}

export function useKitPolling(kitId: string | null) {
  const [kit, setKit] = useState<KitSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!kitId) return;
    try {
      setError(null);
      const { data } = await api.get<KitSnapshot>(`/kits/${kitId}`);
      setKit(data);
    } catch {
      setError('Não foi possível carregar os materiais.');
    }
  }, [kitId]);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(initialLoad);
  }, [load]);

  return { kit, error, reload: load };
}
