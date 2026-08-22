import { useEffect, useState } from 'react';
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

  useEffect(() => {
    if (!kitId) return;
    let active = true;
    const timer = setInterval(() => void load(), 3000);
    const load = async () => {
      try {
        const { data } = await api.get<KitSnapshot>(`/kits/${kitId}`);
        if (!active) return;
        setKit(data);
        const statuses = Object.values(data.materials).map((material) => material.status);
        if (statuses.length > 0 && statuses.every((status) => status === 'COMPLETED' || status === 'FAILED')) {
          clearInterval(timer);
        }
      } catch { if (active) setError('Não foi possível carregar os materiais.'); }
    };
    void load();
    return () => { active = false; clearInterval(timer); };
  }, [kitId]);

  return { kit, error };
}
