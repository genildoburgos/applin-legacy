import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export interface OrderProgress {
  status: string;
  productStatus?: string;
}

export function useOrderPolling(orderId: string | null, editToken?: string | null) {
  const [progress, setProgress] = useState<OrderProgress | null>(null);
  useEffect(() => {
    if (!orderId) return;
    let active = true;
    const timer = setInterval(() => void load().catch(() => undefined), 5000);
    const load = async () => {
      const { data } = await api.get<OrderProgress>(`/billing/public-order/${orderId}/progress`, {
        headers: editToken ? { 'x-resume-edit-token': editToken } : undefined,
      });
      if (!active) return;
      setProgress(data);
      if (['APPROVED_CREDITED', 'FAILED', 'CREDIT_FAILED', 'DELIVERY_FAILED', 'EXPIRED'].includes(data.status)) clearInterval(timer);
    };
    void load().catch(() => undefined);
    return () => { active = false; clearInterval(timer); };
  }, [editToken, orderId]);
  return progress;
}
