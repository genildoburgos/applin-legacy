'use client';

import { useEffect } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ALL_TEMPLATES } from './PaywallGuard';
import { TemplatePickerModal } from './TemplatePickerModal';
import EditResumeModal from './EditResumeModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ResumePreviewFrame } from './preview/ResumePreviewFrame';
import { ResumePreviewFullscreen } from './preview/ResumePreviewFullscreen';
import { ResumePreviewToolbar } from './preview/ResumePreviewToolbar';
import { useResumePreviewHtml } from './preview/useResumePreviewHtml';
import { useResumePreviewPagination } from './preview/useResumePreviewPagination';
import { useResumePreviewState } from './preview/useResumePreviewState';
import type { ResumeAccess } from '@/lib/resumeAccess';

interface ResumePreviewCanvasProps {
  resumeId: string | null;
  resumeData: Record<string, unknown> | null;
  selectedTemplate: string;
  jobDescription?: string | null;
  /** Callback quando o usuário troca de template pelo header */
  onTemplateChange?: (template: string) => void;
  /** Guard de paywall ao tentar trocar template */
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  /** Quando fornecido, exibe botão "Editar" que abre o EditResumeModal */
  onSaveEdit?: (data: Record<string, unknown>) => Promise<void> | void;
  /** Triggered when the lock overlay or download buttons are clicked */
  onDownloadClick?: () => void;
  /** Oculta o header de controles (usado no CanvasFlow público) */
  hideHeader?: boolean;
  /** @deprecated use hideHeader */
  hideEditOverlay?: boolean;
  isPublic?: boolean;
  publicEditToken?: string | null;
  access?: ResumeAccess;
  onEditorOpen?: () => void;
}

export default function ResumePreviewCanvas({
  resumeId,
  resumeData,
  selectedTemplate,
  jobDescription,
  onTemplateChange,
  onTemplateAttempt,
  onSaveEdit,
  onDownloadClick,
  hideHeader = false,
  isPublic = false,
  publicEditToken,
  onEditorOpen,
}: ResumePreviewCanvasProps) {
  const { t } = useSafeTranslation();
  const previewState = useResumePreviewState();

  const safeTemplate = ALL_TEMPLATES.includes(
    selectedTemplate as (typeof ALL_TEMPLATES)[number],
  )
    ? selectedTemplate
    : 'harvard';

  useEffect(() => {
    if (onTemplateChange && selectedTemplate !== safeTemplate) {
      onTemplateChange(safeTemplate);
    }
  }, [onTemplateChange, safeTemplate, selectedTemplate]);

  const {
    previewHtml,
    isPreviewLoading,
    previewError,
    retry,
  } = useResumePreviewHtml({
    isPublic,
    publicEditToken,
    resumeData,
    resumeId,
    safeTemplate,
  });

  const {
    iframeRef,
    fullscreenIframeRef,
    iframeHeight,
    fullscreenIframeHeight,
    pageCount,
    handleIframeLoad,
  } = useResumePreviewPagination({ isPublic });

  const handleTemplateSelect = async (template: string) => {
    if (onTemplateAttempt) {
      const allowed = await onTemplateAttempt(template);
      if (!allowed) return;
    }
    onTemplateChange?.(template);
  };

  const openJobDescriptionFromFullscreen = () => {
    previewState.setIsFullscreenOpen(false);
    previewState.setIsJobDescModalOpen(true);
  };

  const openEditFromFullscreen = () => {
    previewState.setIsFullscreenOpen(false);
    previewState.setEditModalOpen(true);
  };

  if (!resumeData) {
    return (
      <section className="flex h-[600px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-brand" />
        <p className="text-sm text-muted-foreground">
          Aguardando geração do currículo...
        </p>
      </section>
    );
  }

  const canChangeTemplate = Boolean(onTemplateChange);
  const canEdit = Boolean(onSaveEdit);
  const isPublicPaywallEdit = Boolean(onDownloadClick && onSaveEdit);
  const hasJobDescription = Boolean(jobDescription);

  return (
    <>
      <div className="flex flex-col rounded-xl border border-border/60 bg-white shadow-md overflow-hidden">
        {!hideHeader && (
          <ResumePreviewToolbar
            canChangeTemplate={canChangeTemplate}
            canEdit={canEdit}
            canOpenFullscreen={Boolean(previewHtml)}
            hasJobDescription={hasJobDescription}
            isPublicPaywallEdit={isPublicPaywallEdit}
            safeTemplate={safeTemplate}
            t={t}
            zoom={previewState.zoom}
            onEdit={() => {
              onEditorOpen?.();
              previewState.setEditModalOpen(true);
            }}
            onOpenFullscreen={previewState.openFullscreenPreview}
            onOpenJobDescription={() => previewState.setIsJobDescModalOpen(true)}
            onOpenTemplatePicker={() => previewState.setTemplatePickerOpen(true)}
            onZoom={previewState.handleZoom}
          />
        )}

        <ResumePreviewFrame
          iframeHeight={iframeHeight}
          iframeRef={iframeRef}
          isPreviewLoading={isPreviewLoading}
          pageCount={pageCount}
          previewError={previewError}
          previewHtml={previewHtml}
          t={t}
          zoom={previewState.zoom}
          onIframeLoad={(pageIndex, event) => handleIframeLoad(pageIndex, event, 'main')}
          onRetry={retry}
        />
      </div>

      {onTemplateChange && (
        <TemplatePickerModal
          open={previewState.templatePickerOpen}
          onOpenChange={previewState.setTemplatePickerOpen}
          selectedTemplate={safeTemplate}
          onSelect={(template) => void handleTemplateSelect(template)}
        />
      )}

      {onSaveEdit && (
        <EditResumeModal
          isOpen={previewState.editModalOpen}
          onClose={() => previewState.setEditModalOpen(false)}
          initialData={resumeData}
          onSave={async (data) => {
            await onSaveEdit(data);
          }}
          title={t('canvas.editResumeTitle')}
          saveLabel={t('canvas.saveAndClose')}
          footerHint={t('canvas.saveHint')}
        />
      )}

      <Dialog open={previewState.isJobDescModalOpen} onOpenChange={previewState.setIsJobDescModalOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {t('canvas.jobOptimized')}
            </DialogTitle>
            <DialogDescription>
              {t('canvas.jobUsedDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 p-4 rounded-xl bg-muted/30 border border-border/50 text-sm whitespace-pre-wrap text-foreground/90">
            {jobDescription}
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => previewState.setIsJobDescModalOpen(false)} variant="outline">
              {t('canvas.close')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <ResumePreviewFullscreen
        canChangeTemplate={canChangeTemplate}
        canEdit={canEdit}
        fullscreenIframeHeight={fullscreenIframeHeight}
        fullscreenIframeRef={fullscreenIframeRef}
        fullscreenZoom={previewState.fullscreenZoom}
        hasJobDescription={hasJobDescription}
        isOpen={previewState.isFullscreenOpen}
        isPublicPaywallEdit={isPublicPaywallEdit}
        previewHtml={previewHtml}
        safeTemplate={safeTemplate}
        t={t}
            onEdit={() => {
              onEditorOpen?.();
              openEditFromFullscreen();
            }}
        onIframeLoad={(pageIndex, event) => handleIframeLoad(pageIndex, event, 'fullscreen')}
        onOpenChange={previewState.setIsFullscreenOpen}
        onOpenJobDescription={openJobDescriptionFromFullscreen}
        onOpenTemplatePicker={() => previewState.setTemplatePickerOpen(true)}
        onZoom={previewState.handleFullscreenZoom}
      />
    </>
  );
}
