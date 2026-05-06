'use client';

import { useEffect } from 'react';
import { ResumeListState } from '@/components/app/ResumeListState';
import { trackEvent } from '@/lib/analytics';

export default function ResumesPage() {
  useEffect(() => {
    trackEvent('resumes_list_view');
  }, []);

  return <ResumeListState />;
}
