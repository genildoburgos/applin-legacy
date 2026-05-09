'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AppPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const action = searchParams.get('action');
    const state = searchParams.get('state');

    if (action === 'generate') {
      router.replace('/app/resumes?compose=1');
      return;
    }

    if (state === 'NEW_GENERATION') {
      router.replace('/app/resumes?compose=1');
      return;
    }

    if (state === 'SETTINGS') {
      router.replace('/app/account');
      return;
    }

    if (state === 'PAYWALL') {
      router.replace('/app/account?tab=billing&confirmPlans=1&plansSource=app_state_paywall');
      return;
    }

    router.replace('/app/resumes');
  }, [router, searchParams]);

  return null;
}
