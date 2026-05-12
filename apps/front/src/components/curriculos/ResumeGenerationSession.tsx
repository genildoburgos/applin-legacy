'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Legacy entrypoint kept for backward compatibility.
 * The creation flow now lives as a contextual modal in /app/resumes.
 */
export default function ResumeGenerationSession() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/app/resumes?compose=1');
  }, [router]);

  return null;
}
