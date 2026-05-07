'use client';

import { useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ReviewModeState from '@/components/app/ReviewModeState';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useResumeExport } from '@/hooks/useResumeExport';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { trackEvent } from '@/lib/analytics';

export default function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = use(params);
  const openEditOnLoad = searchParams.get('mode') === 'edit';
  
  useEffect(() => {
    trackEvent('resume_detail_view', { resumeId: id });
  }, [id]);

  const [isLoading, setIsLoading] = useState(true);
  
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);
  const selectedTemplate = useCurriculosFlowStore((s) => s.selectedTemplate);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);

  const credits = useAuthStore((s) => s.credits);
  const isPaidUser = useAuthStore((s) => s.isPaidUser);

  const { isAutoSaving, lastSavedAt, handleApplyEdits } = useAutoSave();
  const {
    exportModalOpen,
    setExportModalOpen,
    shareUrl,
    exportExpiresAt,
    isPreparingExport,
    isCopyingLink,
    handleExport,
    handleDownload,
    handleCopyLink,
    handlePrepareExportLink
  } = useResumeExport(id);

  useEffect(() => {
    const fetchResume = async () => {
      // Se já temos o currículo na store e o ID bate, não precisamos buscar de novo (otimização)
      if (resumeId === id && previewData) {
        setIsLoading(false);
        return;
      }

      try {
        const resume = await resumesService.getById(id);
        setGenerationResult({
          candidateId: resume.candidateId,
          resumeId: resume.id,
          previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
        });
      } catch (error) {
        console.error('Failed to fetch resume', error);
        router.push('/app/resumes');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResume();
  }, [id, resumeId, previewData, setGenerationResult, router]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <LoadingSpinner className="w-8 h-8 text-brand" />
      </div>
    );
  }

  return (
    <ReviewModeState
      resumeId={id}
      previewData={previewData}
      selectedTemplate={selectedTemplate}
      onTemplateChange={(template) => {
        setDraftFields({ selectedTemplate: template });
        persistDraft();
      }}
      onApplyEdits={handleApplyEdits}
      isSaving={isAutoSaving}
      hasUnsavedEdits={false} // useAutoSave manages this internally via inlineEdits in store
      credits={credits}
      isPaidUser={isPaidUser}
      isExporting={isPreparingExport}
      onExport={() => void handleExport()}
      lastSavedAt={lastSavedAt}
      onBackToList={() => router.push('/app/resumes')}
      
      exportModalOpen={exportModalOpen}
      setExportModalOpen={setExportModalOpen}
      shareUrl={shareUrl}
      exportExpiresAt={exportExpiresAt}
      isCopyingLink={isCopyingLink}
      onDownload={handleDownload}
      onCopyLink={() => void handleCopyLink()}
      onRegenerate={() => void handlePrepareExportLink()}
      openEditOnLoad={openEditOnLoad}
    />
  );
}
