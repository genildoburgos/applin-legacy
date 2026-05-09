'use client';

import { useCallback, useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ReviewModeState from '@/components/app/ReviewModeState';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useResumeExport } from '@/hooks/useResumeExport';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { trackEvent } from '@/lib/analytics';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { ContextualCreditPaywall } from '@/components/billing/ContextualCreditPaywall';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';

export default function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = use(params);
  const openEditOnLoad = searchParams.get('mode') === 'edit';
  
  useEffect(() => {
    trackEvent('resume_detail_view', { resumeId: id });
  }, [id]);

  const [isLoading, setIsLoading] = useState(true);
  const [isHarvardPaywallOpen, setIsHarvardPaywallOpen] = useState(false);
  
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);
  const selectedTemplate = useCurriculosFlowStore((s) => s.selectedTemplate);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
  const hasUnsavedEdits = useCurriculosFlowStore((s) => Object.keys(s.inlineEdits).length > 0);
  const credits = useAuthStore((s) => s.credits);
  const creditsExpiry = useAuthStore((s) => s.creditsExpiry);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);

  const { offers, isLoading: isBillingLoading, error: billingError } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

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
    handlePrepareExportLink,
    autoDownloadTriggered,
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

  const handleTemplateAttempt = useCallback(async (template: string) => {
    if (template !== 'harvard') return true;

    try {
      await fetchCredits();
    } catch {
      return true;
    }

    if (useAuthStore.getState().credits > 0) return true;

    setIsHarvardPaywallOpen(true);
    trackEvent('contextual_paywall_opened', {
      context: 'harvard_template_render',
      resumeId: id,
    });
    return false;
  }, [fetchCredits, id]);

  const handleBuyFromHarvardPaywall = useCallback((packageId: string) => {
    void startCheckout(packageId, {
      source: 'contextual_paywall_harvard',
      returnUrl: `/app/resumes/${id}`,
    });
  }, [id, startCheckout]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <LoadingSpinner className="w-8 h-8 text-brand" />
      </div>
    );
  }

  return (
    <>
      <ReviewModeState
        resumeId={id}
        previewData={previewData}
        selectedTemplate={selectedTemplate}
        onTemplateAttempt={handleTemplateAttempt}
        onTemplateChange={(template) => {
          setDraftFields({ selectedTemplate: template });
          persistDraft();
        }}
        onApplyEdits={handleApplyEdits}
        isSaving={isAutoSaving}
        hasUnsavedEdits={hasUnsavedEdits}
        isExporting={isPreparingExport}
        onExport={() => void handleExport()}
        lastSavedAt={lastSavedAt}
        onBackToList={() => router.push('/app/resumes')}
        exportModalOpen={exportModalOpen}
        setExportModalOpen={setExportModalOpen}
        shareUrl={shareUrl}
        exportExpiresAt={exportExpiresAt}
        isCopyingLink={isCopyingLink}
        autoDownloadTriggered={autoDownloadTriggered}
        onDownload={handleDownload}
        onCopyLink={() => void handleCopyLink()}
        onRegenerate={() => void handlePrepareExportLink()}
        openEditOnLoad={openEditOnLoad}
      />

      <ContextualCreditPaywall
        open={isHarvardPaywallOpen}
        onOpenChange={setIsHarvardPaywallOpen}
        reason="harvard"
        credits={credits}
        creditsExpiry={creditsExpiry}
        offers={offers}
        isLoadingOffers={isBillingLoading}
        offersError={billingError}
        isProcessingPackage={isProcessingPackage}
        onBuyPackage={handleBuyFromHarvardPaywall}
      />

      <IntegratedCheckoutSheet
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />
    </>
  );
}
