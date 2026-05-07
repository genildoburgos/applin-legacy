'use client';

import { useEffect, useState } from 'react';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import PreviewActionBar from '@/components/curriculos/PreviewActionBar';
import PaywallGuard from '@/components/curriculos/PaywallGuard';
import EditResumeModal from '@/components/curriculos/EditResumeModal';
import ExportResumeModal from '@/components/curriculos/ExportResumeModal';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  credits: number;
  isPaidUser: boolean | null;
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
  credits,
  isPaidUser,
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
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    if (!resumeId) return;
    trackEvent('botao_download_visualizado', { resumeId, origin: 'review_mode' });
  }, [resumeId]);

  useEffect(() => {
    if (openEditOnLoad) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsEditModalOpen(true);
    }
  }, [openEditOnLoad]);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6 md:px-6 lg:px-8">
      <div className="flex flex-col gap-8">
        <main className="w-full space-y-6">
          <div className="space-y-4">
            <PreviewActionBar
              selectedTemplate={selectedTemplate}
              onTemplateChange={onTemplateChange}
              onEdit={() => setIsEditModalOpen(true)}
              onExport={onExport}
              isSaving={isSaving}
              hasUnsavedEdits={hasUnsavedEdits}
              credits={credits}
              isPaidUser={isPaidUser}
              lastSavedAt={lastSavedAt}
              onBackToList={onBackToList}
            />

            <section className="rounded-xl border border-brand/20 bg-brand/5 p-4">
              <h2 className="text-base font-semibold text-foreground">Seu currículo está pronto</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Compare com seu currículo antigo, revise as informações e personalize se quiser. Quando estiver ok, baixe o PDF para usar na candidatura.
              </p>
              <div className="mt-3">
                <Button type="button" variant="brand" onClick={onExport} className="w-full sm:w-auto">
                  Baixar currículo em PDF
                </Button>
              </div>
            </section>
          </div>

          <div className="lg:sticky lg:top-24">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData}
              selectedTemplate={selectedTemplate}
              onEdit={() => setIsEditModalOpen(true)}
            />
          </div>
          <PaywallGuard credits={credits} isPaidUser={isPaidUser} />

        </main>
      </div>

      <EditResumeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={previewData || {}}
        onSave={onApplyEdits}
      />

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
