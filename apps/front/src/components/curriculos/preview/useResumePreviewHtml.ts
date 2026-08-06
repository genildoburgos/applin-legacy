import { useEffect, useState } from 'react';
import { resumesService } from '@/services/resumes.service';
import { prepareResumePreviewHtml } from './resumePreviewHtml';

interface UseResumePreviewHtmlOptions {
  isPublic: boolean;
  publicEditToken?: string | null;
  resumeData: Record<string, unknown> | null;
  resumeId: string | null;
  safeTemplate: string;
}

export function useResumePreviewHtml({
  isPublic,
  publicEditToken,
  resumeData,
  resumeId,
  safeTemplate,
}: UseResumePreviewHtmlOptions) {
  const [previewHtml, setPreviewHtml] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!resumeId || !resumeData) return;

    let cancelled = false;
    setIsPreviewLoading(true);
    setPreviewError(null);

    const timer = window.setTimeout(async () => {
      try {
        const payload = { templateId: safeTemplate, resumeData };
        const response = isPublic
          ? await resumesService.previewHtmlPublic(resumeId, payload, publicEditToken || undefined)
          : await resumesService.previewHtml(resumeId, payload);

        if (!cancelled) {
          setPreviewHtml(prepareResumePreviewHtml(response.html, isPublic));
        }
      } catch (error) {
        if (!cancelled) {
          setPreviewError(
            error instanceof Error
              ? error.message
              : 'Falha ao renderizar preview.',
          );
        }
      } finally {
        if (!cancelled) setIsPreviewLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isPublic, publicEditToken, resumeData, resumeId, retryCount, safeTemplate]);

  return {
    previewHtml,
    isPreviewLoading,
    previewError,
    retry: () => setRetryCount((count) => count + 1),
  };
}
