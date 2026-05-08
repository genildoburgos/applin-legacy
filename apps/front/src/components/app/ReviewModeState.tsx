'use client';

import { useEffect } from 'react';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import PreviewActionBar from '@/components/curriculos/PreviewActionBar';
import PaywallGuard from '@/components/curriculos/PaywallGuard';
import EditResumePanel from '@/components/curriculos/EditResumePanel';
import ExportResumeModal from '@/components/curriculos/ExportResumeModal';
import { trackEvent } from '@/lib/analytics';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  isExporting: boolean;
  onExport: () => void;
  lastSavedAt?: string | null;
  onBackToList: () => void;
  
  // New export props
  exportModalOpen: boolean;
  setExportModalOpen: (open: boolean) => void;
  shareUrl: string | null;
  exportExpiresAt: string | null;
  isCopyingLink: boolean;
  onDownload: () => void;
  onCopyLink: () => void;
  onRegenerate: () => void;
  openEditOnLoad?: boolean;
}

export default function ReviewModeState({
  resumeId,
  previewData,
  selectedTemplate,
  onTemplateChange,
  onApplyEdits,
  isSaving,
  hasUnsavedEdits,
  isExporting,
  onExport,
  lastSavedAt,
  onBackToList,
  
  exportModalOpen,
  setExportModalOpen,
  shareUrl,
  exportExpiresAt,
  isCopyingLink,
  onDownload,
  onCopyLink,
  onRegenerate,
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

  const atsScoreRaw = (previewData?.atsScore as number | undefined) ?? null;
  const atsScore = typeof atsScoreRaw === 'number' && Number.isFinite(atsScoreRaw) ? Math.round(atsScoreRaw) : null;

  return (
    <div className="mx-auto max-w-[1700px] px-3 py-3 sm:px-4 md:px-5 lg:px-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-card px-3 py-2">
          <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground">Modo foco</p>
          <p className="font-mono text-xs text-muted-foreground">
            ATS {atsScore !== null ? `${atsScore}/100` : '--/100'}
          </p>
        </div>

        <main className="space-y-4">
          <div>
            <PreviewActionBar
              selectedTemplate={selectedTemplate}
              onTemplateChange={onTemplateChange}
              onExport={onExport}
              onRegenerate={onRegenerate}
              isSaving={isSaving}
              hasUnsavedEdits={hasUnsavedEdits}
              lastSavedAt={lastSavedAt}
              onBackToList={onBackToList}
            />
          </div>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div id="resume-editor-form" className="min-w-0 xl:sticky xl:top-4 xl:self-start">
              <EditResumePanel
                initialData={previewData || {}}
                onSave={onApplyEdits}
              />
            </div>

            <div className="min-w-0">
              <div className="rounded-xl border border-border/70 bg-card p-2 sm:p-3">
                <ResumePreviewCanvas
                  resumeId={resumeId}
                  resumeData={previewData}
                  selectedTemplate={selectedTemplate}
                  onEdit={() => undefined}
                />
              </div>
            </div>
          </section>
          <PaywallGuard />
        </main>
      </div>

      <ExportResumeModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        resumeId={resumeId}
        previewData={previewData}
        shareUrl={shareUrl}
        expiresAt={exportExpiresAt}
        isPreparing={isExporting}
        isCopying={isCopyingLink}
        onCopyLink={onCopyLink}
        onDownload={onDownload}
        onRegenerate={onRegenerate}
      />
    </div>
  );
}
