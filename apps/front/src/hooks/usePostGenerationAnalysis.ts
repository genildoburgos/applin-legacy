'use client';

import { useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export function usePostGenerationAnalysis() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasProcessedRef = useRef(false);

  // Detect URL params on mount and redirect to detail page
  useEffect(() => {
    if (hasProcessedRef.current) return;

    const resumeIdParam = searchParams.get('generatedResumeId');
    const showAnalysis = searchParams.get('showAnalysis') === 'true';

    if (!resumeIdParam || !showAnalysis) return;

    hasProcessedRef.current = true;

    // Redirect to the resume detail page and ask it to open the analysis modal.
    router.replace(`/app/resumes/${resumeIdParam}?analysis=1`);
  }, [searchParams, router]);
}
