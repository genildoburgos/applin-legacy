'use client';

import { useEffect } from 'react';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import PreviewActionBar from '@/components/curriculos/PreviewActionBar';
import PaywallGuard from '@/components/curriculos/PaywallGuard';
import EditResumePanel from '@/components/curriculos/EditResumePanel';
import { trackEvent } from '@/lib/analytics';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  isExporting: boolean;
  isCopyingLink: boolean;
  onDownloadPdf: () => void;
  onCopyLink: () => void;
  lastSavedAt?: string | null;
  onBackToList: () => void;
  openEditOnLoad?: boolean;
}

export default function ReviewModeState({
  resumeId,
  previewData,
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onApplyEdits,
  isSaving,
  hasUnsavedEdits,
  isExporting,
  isCopyingLink,
  onDownloadPdf,
  onCopyLink,
  lastSavedAt,
  onBackToList,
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
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground/50">Editor</span>
        </div>

        <main className="space-y-4">
          <PreviewActionBar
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
            onBackToList={onBackToList}
          />

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div id="resume-editor-form" className="min-w-0 xl:sticky xl:top-4 xl:self-start">
              <EditResumePanel
                initialData={previewData || {}}
                onSave={onApplyEdits}
              />
            </div>

            <div className="min-w-0">
              <div className="rounded-xl border border-border bg-white/[0.01] p-1.5 sm:p-2">
                <ResumePreviewCanvas
                  resumeId={resumeId}
                  resumeData={previewData}
                  selectedTemplate={selectedTemplate}
                />
              </div>
            </div>
          </section>
          <PaywallGuard />
        </main>
      </div>
    </div>
  );
}
