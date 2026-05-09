import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import { trackEvent } from '@/lib/analytics';
import { mapApiErrorToUi } from '@/lib/apiError';
import { resolveExportTemplate } from '@/components/curriculos/PaywallGuard';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';

export function useResumeExport(resumeId: string | null) {
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [exportExpiresAt, setExportExpiresAt] = useState<string | null>(null);
  const [isPreparingExport, setIsPreparingExport] = useState(false);
  const [isCopyingLink, setIsCopyingLink] = useState(false);
  const [autoDownloadTriggered, setAutoDownloadTriggered] = useState(false);
  const shouldAutoDownloadRef = useRef(false);

  const fetchCredits = useAuthStore((s) => s.fetchCredits);
  const selectedTemplate = useCurriculosFlowStore((s) => s.selectedTemplate);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const inlineEdits = useCurriculosFlowStore((s) => s.inlineEdits);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
  const setError = useCurriculosFlowStore((s) => s.setError);

  useEffect(() => {
    setDownloadUrl(null);
    setShareUrl(null);
    setExportExpiresAt(null);
  }, [resumeId]);

  const handlePrepareExportLink = async () => {
    if (!resumeId || !previewData) return;

    try {
      setIsPreparingExport(true);
      await fetchCredits();
      const exportTemplate = resolveExportTemplate(selectedTemplate);
      if (Object.keys(inlineEdits).length > 0) {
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
      trackEvent('download_url_gerada', {
        resumeId,
        hasDownloadUrl: Boolean(download.url),
        hasShareUrl: Boolean(share.url),
      });
      const expiresAt = new Date(Date.now() + 900000).toISOString();
      setExportExpiresAt(expiresAt);

      // Auto-download: trigger download immediately when PDF is ready
      if (shouldAutoDownloadRef.current && download.url) {
        shouldAutoDownloadRef.current = false;
        setAutoDownloadTriggered(true);
        try {
          const link = document.createElement('a');
          link.href = download.url;
          link.setAttribute('download', '');
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          trackEvent('auto_download_concluido', {
            resumeId,
            stage: 'auto_download_pos_geracao',
          });
        } catch {
          trackEvent('auto_download_falhou', { resumeId });
        }
      }
      
      void fetchCredits();
    } catch (error: unknown) {
      console.error('[ExportError]', error);
      const uiError = mapApiErrorToUi(error, 'export');
      trackEvent('download_falhou', {
        stage: 'geracao_url_download',
        resumeId,
        message: uiError.message,
      });
      setError(uiError.message);
    } finally {
      setIsPreparingExport(false);
    }
  };

  const handleExport = async () => {
    setExportModalOpen(true);
    setAutoDownloadTriggered(false);
    
    const isUrlValid = downloadUrl && shareUrl && exportExpiresAt && new Date(exportExpiresAt).getTime() > Date.now();
    if (!isUrlValid) {
      shouldAutoDownloadRef.current = true;
      await handlePrepareExportLink();
    }
  };

  const handleDownload = useCallback(() => {
    trackEvent('clicou_baixar_pdf', {
      resumeId,
      hasDownloadUrl: Boolean(downloadUrl),
    });

    if (!downloadUrl) {
      trackEvent('download_falhou', {
        stage: 'download_click_sem_url',
        resumeId,
      });
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = downloadUrl;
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
  }, [downloadUrl, resumeId]);

  const handleCopyLink = async () => {
    if (!shareUrl) return;

    try {
      setIsCopyingLink(true);
      await navigator.clipboard.writeText(shareUrl);
    } catch (error: unknown) {
      const uiError = mapApiErrorToUi(error, 'export');
      setError(uiError.message);
    } finally {
      setIsCopyingLink(false);
    }
  };

  return {
    exportModalOpen,
    setExportModalOpen,
    downloadUrl,
    shareUrl,
    exportExpiresAt,
    isPreparingExport,
    isCopyingLink,
    autoDownloadTriggered,
    handlePrepareExportLink,
    handleExport,
    handleDownload,
    handleCopyLink,
  };
}
