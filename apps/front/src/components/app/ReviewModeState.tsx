'use client';

import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import CompactToolbar from '@/components/curriculos/CompactToolbar';
import EditResumePanel from '@/components/curriculos/EditResumePanel';
import MobileFixedDownloadButton from '@/components/curriculos/MobileFixedDownloadButton';
import { Button } from '@/components/ui/button';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { trackEvent } from '@/lib/analytics';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  onFlushSave?: () => Promise<void> | void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  isExporting: boolean;
  isCopyingLink: boolean;
  onDownloadPdf: () => void;
  onCopyLink: () => void;
  lastSavedAt?: string | null;
  onBackToList: () => void;
  onViewAnalysis?: () => void;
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
  isSaving,
  hasUnsavedEdits,
  isExporting,
  isCopyingLink,
  onDownloadPdf,
  onCopyLink,
  lastSavedAt,
  onBackToList,
  onViewAnalysis,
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
          <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm pb-3">
            <CompactToolbar
              selectedTemplate={selectedTemplate}
              onTemplateChange={onTemplateChange}
              onTemplateAttempt={onTemplateAttempt}
              onDownloadPdf={onDownloadPdf}
              onCopyLink={onCopyLink}
              isExporting={isExporting}
              isCopyingLink={isCopyingLink}
              isSaving={isSaving}
              hasUnsavedEdits={hasUnsavedEdits}
              lastSavedAt={lastSavedAt}
              onFlushSave={onFlushSave}
              onViewAnalysis={onViewAnalysis}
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
        onDownloadPdf={onDownloadPdf}
        onFlushSave={onFlushSave}
        isExporting={isExporting}
      />
    </div>
  );
}
