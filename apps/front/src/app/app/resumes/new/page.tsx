'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function NewResumePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/app/resumes?compose=1');
  }, [router]);

  return null;
}