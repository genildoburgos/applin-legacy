import { useEffect } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { toast } from '@/store/toastStore';
import { useAuthStore } from '@/store/authStore';
import { trackEvent } from '@/lib/analytics';

export function useCheckoutReturn() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    const paymentStatus = searchParams.get('payment_status');

    if (paymentStatus) {
      trackEvent('checkout_retorno_detectado', {
        paymentStatus,
        path: pathname,
        requestId: searchParams.get('request_id') ?? undefined,
        userId: userId ?? undefined,
      });

      if (paymentStatus === 'success') {
        toast.info('Validando pagamento. Seus créditos serão liberados em instantes.');
        void fetchCredits();
      } else if (paymentStatus === 'pending') {
        toast.info('Pagamento pendente. Assim que aprovado, os créditos serão liberados.');
      } else if (paymentStatus === 'failure') {
        toast.error('Pagamento não concluído. Tente novamente.');
      }

      const newParams = new URLSearchParams(window.location.search);
      newParams.delete('payment_status');
      const queryStr = newParams.toString();
      router.replace(`${pathname}${queryStr ? `?${queryStr}` : ''}`, { scroll: false });
    }
  }, [searchParams, router, pathname, fetchCredits, userId]);
}
