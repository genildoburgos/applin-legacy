import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import { trackEvent } from '@/lib/analytics';
import { mapApiErrorToUi } from '@/lib/apiError';
import { resolveExportTemplate } from '@/components/curriculos/PaywallGuard';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { toast } from '@/store/toastStore';

export type ResumeDownloadOrigin =
  | 'toolbar'
  | 'preview_sticky'
  | 'mobile_sticky'
  | 'analysis_view'
  | 'job_modal'
  | 'success_modal';

const SEVEN_DAYS_IN_MS = 7 * 24 * 60 * 60 * 1000;

export function useResumeExport(resumeId: string | null) {
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [exportExpiresAt, setExportExpiresAt] = useState<string | null>(null);
  const [preparedTemplate, setPreparedTemplate] = useState<string | null>(null);
  const [isPreparingExport, setIsPreparingExport] = useState(false);
  const [isCopyingLink, setIsCopyingLink] = useState(false);

  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const selectedTemplate = useCurriculosFlowStore((s) => s.selectedTemplate);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const inlineEdits = useCurriculosFlowStore((s) => s.inlineEdits);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
  const setError = useCurriculosFlowStore((s) => s.setError);
  const hasInlineEdits = Object.keys(inlineEdits).length > 0;

  const clearPreparedExport = useCallback(() => {
    setDownloadUrl(null);
    setShareUrl(null);
    setExportExpiresAt(null);
    setPreparedTemplate(null);
  }, []);

  useEffect(() => {
    clearPreparedExport();
  }, [clearPreparedExport, resumeId]);

  useEffect(() => {
    clearPreparedExport();
  }, [clearPreparedExport, selectedTemplate]);

  useEffect(() => {
    if (!hasInlineEdits) return;
    clearPreparedExport();
  }, [clearPreparedExport, hasInlineEdits]);

  const triggerBrowserDownload = useCallback((url: string) => {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', '');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      trackEvent('download_concluido', {
        stage: 'download_disparado_no_navegador',
        resumeId,
      });
    } catch (error: unknown) {
      trackEvent('download_falhou', {
        stage: 'download_click_exception',
        resumeId,
        message: error instanceof Error ? error.message : 'unknown_error',
      });
    }
  }, [resumeId]);

  const handlePrepareExportLink = async () => {
    if (!resumeId || !previewData) return;

    try {
      setIsPreparingExport(true);
      await fetchCredits();
      const exportTemplate = resolveExportTemplate(selectedTemplate);
      if (hasInlineEdits) {
        const updated = await resumesService.updateResume(resumeId, {
          data: previewData,
        });
        setDraftFields({
          previewData: (updated.data ?? updated.resumeData ?? previewData) as Record<string, unknown>,
          inlineEdits: {},
        });
        persistDraft();
      }

      await resumesService.generatePdf(resumeId, { templateId: exportTemplate });
      const [download, share] = await Promise.all([
        resumesService.getDownloadUrl(resumeId, { disposition: 'attachment' }),
        resumesService.getDownloadUrl(resumeId, { disposition: 'inline' }),
      ]);

      setDownloadUrl(download.url);
      setShareUrl(share.url);
      setPreparedTemplate(exportTemplate);
      trackEvent('download_url_gerada', {
        resumeId,
        hasDownloadUrl: Boolean(download.url),
        hasShareUrl: Boolean(share.url),
      });
      const expiresAt = new Date(Date.now() + SEVEN_DAYS_IN_MS).toISOString();
      setExportExpiresAt(expiresAt);

      void fetchCredits();

      return { downloadUrl: download.url, shareUrl: share.url };
    } catch (error: unknown) {
      console.error('[ExportError]', error);
      const uiError = mapApiErrorToUi(error, 'export');
      trackEvent('download_falhou', {
        stage: 'geracao_url_download',
        resumeId,
        message: uiError.message,
      });
      setError(uiError.message);
      return null;
    } finally {
      setIsPreparingExport(false);
    }
  };

  const handleDirectDownload = async (origin: ResumeDownloadOrigin = 'toolbar') => {
    const exportTemplate = resolveExportTemplate(selectedTemplate);
    const isPreparedTemplateCurrent = preparedTemplate === exportTemplate;

    trackEvent('clicou_baixar_pdf', {
      resumeId,
      hasDownloadUrl: Boolean(downloadUrl),
      origin,
    });

    // If we already have a valid URL generated for this template and no pending edits, use it directly.
    const isUrlValid = Boolean(
      downloadUrl &&
      exportExpiresAt &&
      new Date(exportExpiresAt).getTime() > Date.now() &&
      isPreparedTemplateCurrent &&
      !hasInlineEdits,
    );
    if (isUrlValid) {
      triggerBrowserDownload(downloadUrl as string);
      toast.success('Download iniciado.');
      return;
    }

    // Otherwise, generate and auto-download
    const result = await handlePrepareExportLink();
    if (result?.downloadUrl) {
      triggerBrowserDownload(result.downloadUrl);
      toast.success('PDF gerado e download iniciado.');
    }
  };

  const handleCopyLink = async () => {
    const exportTemplate = resolveExportTemplate(selectedTemplate);
    const isPreparedTemplateCurrent = preparedTemplate === exportTemplate;

    // If we don't have a valid share URL for current template and current data, generate one first.
    const isUrlValid = Boolean(
      shareUrl &&
      exportExpiresAt &&
      new Date(exportExpiresAt).getTime() > Date.now() &&
      isPreparedTemplateCurrent &&
      !hasInlineEdits,
    );

    let urlToCopy = shareUrl;

    if (!isUrlValid) {
      const result = await handlePrepareExportLink();
      if (!result?.shareUrl) return;
      urlToCopy = result.shareUrl;
    }

    if (!urlToCopy) return;

    try {
      setIsCopyingLink(true);
      await navigator.clipboard.writeText(urlToCopy);
      toast.success('Link copiado para a área de transferência.');
      trackEvent('link_copiado', { resumeId });
    } catch (error: unknown) {
      const uiError = mapApiErrorToUi(error, 'export');
      setError(uiError.message);
    } finally {
      setIsCopyingLink(false);
    }
  };

  return {
    downloadUrl,
    shareUrl,
    exportExpiresAt,
    isPreparingExport,
    isCopyingLink,
    handlePrepareExportLink,
    handleDirectDownload,
    handleCopyLink,
  };
}
