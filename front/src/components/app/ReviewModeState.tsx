'use client';

import { useState } from 'react';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import PreviewActionBar from '@/components/curriculos/PreviewActionBar';
import PaywallGuard from '@/components/curriculos/PaywallGuard';
import EditResumeModal from '@/components/curriculos/EditResumeModal';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  credits: number;
  isExporting: boolean;
  onExport: () => void;
  lastSavedAt?: string | null;
  onBackToList: () => void;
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
  isExporting,
  onExport,
  lastSavedAt,
  onBackToList,
}: ReviewModeStateProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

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
              isExporting={isExporting}
              credits={credits}
              lastSavedAt={lastSavedAt}
              onBackToList={onBackToList}
            />

            <PaywallGuard credits={credits} selectedTemplate={selectedTemplate} />
          </div>

          <div className="lg:sticky lg:top-24">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData}
              selectedTemplate={selectedTemplate}
              onEdit={() => setIsEditModalOpen(true)}
              hideEditOverlay={isEditModalOpen}
            />
          </div>
        </main>
      </div>

      <EditResumeModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        initialData={previewData || {}}
        onSave={onApplyEdits}
      />
    </div>
  );
}
