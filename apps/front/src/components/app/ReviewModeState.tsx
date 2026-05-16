'use client';

import { useEffect } from 'react';
import { ArrowLeft, Download, Link2, Loader2 } from 'lucide-react';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import CompactToolbar from '@/components/curriculos/CompactToolbar';
import EditResumePanel from '@/components/curriculos/EditResumePanel';
import MobileFixedDownloadButton from '@/components/curriculos/MobileFixedDownloadButton';
import { Button } from '@/components/ui/button';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { trackEvent } from '@/lib/analytics';
import type { ResumeDownloadOrigin } from '@/hooks/useResumeExport';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  onFlushSave?: () => Promise<void> | void;
  isExporting: boolean;
  isCopyingLink: boolean;
  onDownloadPdf: (origin?: ResumeDownloadOrigin) => void;
  onCopyLink: () => void;
  onBackToList: () => void;
  onViewAnalysis?: () => void;
  onViewJobDescription?: () => void;
  onCreateNewVersion?: () => void;
  openEditOnLoad?: boolean;
}

export default function ReviewModeState({
  resumeId,
  previewData,
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onApplyEdits,
  onFlushSave,
  isExporting,
  isCopyingLink,
  onDownloadPdf,
  onCopyLink,
  onBackToList,
  onViewAnalysis,
  onViewJobDescription,
  onCreateNewVersion,
  openEditOnLoad = false,
}: ReviewModeStateProps) {
  useEffect(() => {
    if (!resumeId) return;
    trackEvent('botao_download_visualizado', { resumeId, origin: 'review_mode' });
  }, [resumeId]);

  useEffect(() => {
    if (!openEditOnLoad) return;
    const formRoot = document.getElementById('resume-editor-form');
    formRoot?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [openEditOnLoad]);

  const handlePreviewStickyDownload = async () => {
    await onFlushSave?.();
    onDownloadPdf('preview_sticky');
  };

  const handleCopyLink = async () => {
    await onFlushSave?.();
    onCopyLink();
  };

  return (
    <div className="mx-auto max-w-[1700px] px-3 py-3 sm:px-4 md:px-5 lg:px-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          useCurriculosFlowStore.getState().setFsmState('RESUME_LIST');
          onBackToList();
        }}
        className="mb-3 h-7 rounded-md px-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="mr-1.5 h-3.5 w-3.5 opacity-60" />
        Voltar
      </Button>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_3fr]">
        {/* Editor Column */}
        <div id="resume-editor-form" className="min-w-0">
          <div className="sticky top-0 z-20 pb-3">
            <CompactToolbar
              selectedTemplate={selectedTemplate}
              onTemplateChange={onTemplateChange}
              onTemplateAttempt={onTemplateAttempt}
              onViewAnalysis={onViewAnalysis}
              onViewJobDescription={onViewJobDescription}
              onCreateNewVersion={onCreateNewVersion}
            />
          </div>
          <div className="mt-3">
            <EditResumePanel
              initialData={previewData || {}}
              onSave={onApplyEdits}
            />
          </div>
        </div>

        {/* Preview Column */}
        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          <div className="sticky top-0 z-20 mb-3 hidden lg:block">
            <div className="grid w-full grid-cols-[2.5rem_minmax(0,1fr)] items-stretch gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => void handleCopyLink()}
                disabled={isCopyingLink || isExporting}
                className="h-10 w-10 shrink-0 rounded-xl border-border/80 bg-background"
                aria-label="Copiar link do currículo"
                title="Copiar link do currículo"
              >
                {isCopyingLink ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Link2 className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="brand"
                size="lg"
                onClick={() => void handlePreviewStickyDownload()}
                disabled={isExporting}
                className="h-10 w-full rounded-xl text-sm font-semibold shadow-md shadow-brand/15"
              >
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                Baixar currículo em PDF
              </Button>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-white/[0.01] p-1.5 sm:p-2">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData}
              selectedTemplate={selectedTemplate}
            />
          </div>
        </div>
      </section>

      {/* Mobile fixed download button */}
      <MobileFixedDownloadButton
        onDownloadPdf={() => onDownloadPdf('mobile_sticky')}
        onFlushSave={onFlushSave}
        isExporting={isExporting}
      />
    </div>
  );
}
