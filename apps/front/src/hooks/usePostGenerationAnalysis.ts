'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ResumeAnalysis } from '@/types';
import { resumesService } from '@/services/resumes.service';
import { trackEvent } from '@/lib/analytics';

interface UsePostGenerationAnalysisReturn {
  analysisModalOpen: boolean;
  setAnalysisModalOpen: (open: boolean) => void;
  analysis: ResumeAnalysis | null;
  analysisResumeId: string | null;
  isLoadingAnalysis: boolean;
  generatedResumeId: string | null;
  openAnalysisForResume: (resumeId: string) => Promise<void>;
}

export function usePostGenerationAnalysis(): UsePostGenerationAnalysisReturn {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasProcessedRef = useRef(false);

  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [analysisResumeId, setAnalysisResumeId] = useState<string | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [generatedResumeId, setGeneratedResumeId] = useState<string | null>(null);

  const fetchAndOpenAnalysis = useCallback(async (resumeId: string) => {
    setIsLoadingAnalysis(true);
    setAnalysisResumeId(resumeId);
    setAnalysisModalOpen(true);

    try {
      const data = await resumesService.getAnalysis(resumeId);
      setAnalysis(data);
    } catch (error) {
      console.error('[usePostGenerationAnalysis] Failed to fetch analysis:', error);
      setAnalysis(null);
    } finally {
      setIsLoadingAnalysis(false);
    }
  }, []);

  const openAnalysisForResume = useCallback(async (resumeId: string) => {
    await fetchAndOpenAnalysis(resumeId);
  }, [fetchAndOpenAnalysis]);

  // Detect URL params on mount and open modal
  useEffect(() => {
    if (hasProcessedRef.current) return;

    const resumeIdParam = searchParams.get('generatedResumeId');
    const showAnalysis = searchParams.get('showAnalysis') === 'true';

    if (!resumeIdParam || !showAnalysis) return;

    hasProcessedRef.current = true;
    setGeneratedResumeId(resumeIdParam);

    // Clean URL params immediately to prevent replay
    const next = new URLSearchParams(searchParams.toString());
    next.delete('generatedResumeId');
    next.delete('showAnalysis');
    const query = next.toString();
    router.replace(query ? `/app/resumes?${query}` : '/app/resumes', { scroll: false });

    // Track post-generation analysis view
    trackEvent('analise_pos_geracao_visualizada', { resumeId: resumeIdParam });

    // Try sessionStorage fast path
    const cached = sessionStorage.getItem(`analysis_${resumeIdParam}`);
    if (cached) {
      sessionStorage.removeItem(`analysis_${resumeIdParam}`);
      try {
        const parsedAnalysis = JSON.parse(cached) as ResumeAnalysis;
        setAnalysis(parsedAnalysis);
        setAnalysisResumeId(resumeIdParam);
        setAnalysisModalOpen(true);
        return;
      } catch {
        // Fall through to API fetch
      }
    }

    // Fallback: fetch from API
    void fetchAndOpenAnalysis(resumeIdParam);
  }, [searchParams, router, fetchAndOpenAnalysis]);

  return {
    analysisModalOpen,
    setAnalysisModalOpen,
    analysis,
    analysisResumeId,
    isLoadingAnalysis,
    generatedResumeId,
    openAnalysisForResume,
  };
}
