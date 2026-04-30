'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from '@/store/toastStore';
import { useAuthStore } from '@/store/authStore';

type BillingReturnStatus = 'sucesso' | 'falha' | 'pendente';

interface BillingReturnPageProps {
  params: {
    status: string;
  };
}

export default function BillingReturnPage({ params }: BillingReturnPageProps) {
  const router = useRouter();
  const fetchCredits = useAuthStore((s) => s.fetchCredits);

  const status = useMemo(
    () => (params.status ?? '').toLowerCase() as BillingReturnStatus,
    [params.status],
  );

  useEffect(() => {
    const finalizeReturn = async () => {
      if (status === 'sucesso') {
        try {
          await fetchCredits();
        } catch {
          // Best effort: if credits sync fails, user can still continue in /app.
        }
        toast.success('Pagamento aprovado. Créditos atualizados.');
      } else if (status === 'pendente') {
        toast.info('Pagamento pendente. Assim que aprovado, os créditos serão liberados.');
      } else if (status === 'falha') {
        toast.error('Pagamento não concluído. Tente novamente.');
      } else {
        toast.info('Retorno de pagamento recebido.');
      }

      router.replace('/app', { scroll: false });
    };

    void finalizeReturn();
  }, [fetchCredits, router, status]);

  return null;
}
