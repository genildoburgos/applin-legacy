import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { toast } from '@/store/toastStore';
import { useAuthStore } from '@/store/authStore';
import { trackEvent } from '@/lib/analytics';

const TRACKED_RETURNS_KEY = 'applin_checkout_return_tracked';

function buildReturnKey(paymentStatus: string, requestId: string | null, pathname: string): string {
  return [paymentStatus, requestId ?? 'no_request_id', pathname].join(':');
}

function hasTrackedReturn(key: string): boolean {
  if (typeof window === 'undefined') return false;
  return window.sessionStorage.getItem(TRACKED_RETURNS_KEY) === key;
}

function markReturnAsTracked(key: string): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(TRACKED_RETURNS_KEY, key);
}

export function useCheckoutReturn() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const setCheckoutReturn = useAuthStore((s) => s.setCheckoutReturn);
  const userId = useAuthStore((s) => s.user?.id);
  const lastHandledKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const paymentStatus = searchParams.get('payment_status');
    if (!paymentStatus) return;

    const requestId = searchParams.get('request_id');
    const returnKey = buildReturnKey(paymentStatus, requestId, pathname);
    const alreadyHandled = lastHandledKeyRef.current === returnKey;
    const alreadyTracked = hasTrackedReturn(returnKey);
    lastHandledKeyRef.current = returnKey;

    setCheckoutReturn({
      paymentStatus,
      requestId,
      path: pathname,
    });

    if (!alreadyHandled && !alreadyTracked) {
      markReturnAsTracked(returnKey);

      trackEvent('checkout_retorno_detectado', {
        paymentStatus,
        path: pathname,
        requestId: requestId ?? undefined,
        userId: userId ?? undefined,
      });

      if (paymentStatus === 'success') {
        toast.info('Validando pagamento. Seus creditos serao liberados em instantes.');
      } else if (paymentStatus === 'pending') {
        toast.info('Pagamento pendente. Assim que aprovado, os creditos serao liberados.');
      } else if (paymentStatus === 'failure') {
        toast.error('Pagamento nao concluido. Tente novamente.');
      }
    }

    if (paymentStatus === 'success') {
      void fetchCredits();
    }

    const newParams = new URLSearchParams(window.location.search);
    newParams.delete('payment_status');
    const queryStr = newParams.toString();
    router.replace(`${pathname}${queryStr ? `?${queryStr}` : ''}`, { scroll: false });
  }, [searchParams, router, pathname, fetchCredits, setCheckoutReturn, userId]);
}
