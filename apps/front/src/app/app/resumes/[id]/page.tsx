'use client';

import { useCallback, useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ReviewModeState from '@/components/app/ReviewModeState';
import { AnalysisModal } from '@/components/app/AnalysisModal';
import { JobDescriptionModal } from '@/components/app/JobDescriptionModal';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useResumeExport } from '@/hooks/useResumeExport';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { trackEvent } from '@/lib/analytics';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { ContextualCreditPaywall } from '@/components/billing/ContextualCreditPaywall';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { ResumeAnalysis } from '@/types';

export default function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = use(params);
  const openEditOnLoad = searchParams.get('mode') === 'edit';
  const openAnalysisOnLoad = searchParams.get('analysis') === '1';
  
  useEffect(() => {
    trackEvent('resume_detail_view', { resumeId: id });
  }, [id]);

  const [isLoading, setIsLoading] = useState(true);
  const [isHarvardPaywallOpen, setIsHarvardPaywallOpen] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [jobDescriptionModalOpen, setJobDescriptionModalOpen] = useState(false);

  // Analysis modal state
  const [analysisModalOpen, setAnalysisModalOpen] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [analysisVariant, setAnalysisVariant] = useState<'full' | 'readonly'>('readonly');
  
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);
  const selectedTemplate = useCurriculosFlowStore((s) => s.selectedTemplate);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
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

  const { handleApplyEdits, flushInlineEdits } = useAutoSave();
  const {
    isPreparingExport,
    isCopyingLink,
    handleDirectDownload,
    handleCopyLink,
  } = useResumeExport(id);

  useEffect(() => {
    const hasHydratedPreview = resumeId === id && Boolean(previewData);
    let active = true;

    if (hasHydratedPreview) {
      setIsLoading(false);
    }

    const fetchResume = async () => {
      if (!hasHydratedPreview) {
        setIsLoading(true);
      }

      try {
        const resume = await resumesService.getById(id);
        if (!active) return;

        setJobDescription(resume.jobDescription ?? '');

        if (hasHydratedPreview) {
          return;
        }

        setGenerationResult({
          candidateId: resume.candidateId,
          resumeId: resume.id,
          previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
        });
        trackEvent('geracao_concluida', {
          source: 'resume_detail_load',
          resumeId: resume.id,
        });
      } catch (error) {
        console.error('Failed to fetch resume', error);
        if (!active) return;

        if (!hasHydratedPreview) {
          router.push('/app/resumes');
        }
      } finally {
        if (!active) return;
        if (!hasHydratedPreview) {
          setIsLoading(false);
        }
      }
    };

    void fetchResume();

    return () => {
      active = false;
    };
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

  const handleBackToList = useCallback(() => {
    router.push('/app/resumes');
  }, [router]);

  const handleCreateNewVersion = useCallback(() => {
    useCurriculosFlowStore.setState({
      candidateId: useCurriculosFlowStore.getState().candidateId,
      resumeId: id,
      file: null,
      sourceFileMeta: null,
      sourceMode: null,
      rawText: '',
      jobDescription: jobDescription ?? '',
      error: null,
      fsmState: 'NEW_GENERATION',
    });
    useCurriculosFlowStore.getState().persistDraft();
    trackEvent('nova_versao_clicado', { resumeId: id, source: 'review_mode_toolbar' });
    router.push('/app/resumes/new');
  }, [id, jobDescription, router]);

  const handleOpenAnalysis = useCallback(async (openVariant: 'full' | 'readonly' = 'readonly') => {
    setAnalysisVariant(openVariant);
    setAnalysisModalOpen(true);
    setIsLoadingAnalysis(true);

    // Try sessionStorage fast path (from post-generation redirect)
    const cached = sessionStorage.getItem(`analysis_${id}`);
    if (cached) {
      sessionStorage.removeItem(`analysis_${id}`);
      try {
        const parsed = JSON.parse(cached) as ResumeAnalysis;
        setAnalysis(parsed);
        setIsLoadingAnalysis(false);
        trackEvent('ver_analise_clicado', { resumeId: id, source: 'editor' });
        return;
      } catch { /* fall through */ }
    }

    try {
      const data = await resumesService.getAnalysis(id);
      setAnalysis(data);
      trackEvent('ver_analise_clicado', { resumeId: id, source: 'editor' });
    } catch {
      setAnalysis(null);
    } finally {
      setIsLoadingAnalysis(false);
    }
  }, [id]);

  const handleOpenJobDescription = useCallback(() => {
    setJobDescriptionModalOpen(true);
    trackEvent('ver_vaga_clicado', { resumeId: id, source: 'editor' });
  }, [id]);

  // Auto-open analysis modal if coming from generation or list action.
  useEffect(() => {
    const cached = sessionStorage.getItem(`analysis_${id}`);
    if (cached) {
      void handleOpenAnalysis('full');
      return;
    }

    if (openAnalysisOnLoad) {
      void handleOpenAnalysis('readonly');
    }
  }, [id, handleOpenAnalysis, openAnalysisOnLoad]);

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
        onFlushSave={flushInlineEdits}
        isExporting={isPreparingExport}
        isCopyingLink={isCopyingLink}
        onDownloadPdf={(origin) => void handleDirectDownload(origin)}
        onCopyLink={() => void handleCopyLink()}
        onBackToList={handleBackToList}
        onViewAnalysis={() => void handleOpenAnalysis('readonly')}
        onViewJobDescription={handleOpenJobDescription}
        onCreateNewVersion={handleCreateNewVersion}
        openEditOnLoad={openEditOnLoad}
      />

      {/* Analysis Modal */}
      <AnalysisModal
        open={analysisModalOpen}
        onOpenChange={setAnalysisModalOpen}
        analysis={analysis}
        resumeId={id}
        isLoading={isLoadingAnalysis}
        isExporting={isPreparingExport}
        variant={analysisVariant}
        templateName={selectedTemplate}
        onReviewInEditor={() => setAnalysisModalOpen(false)}
        onDownloadPdf={() => {
          void handleDirectDownload('analysis_modal');
        }}
      />

      <JobDescriptionModal
        open={jobDescriptionModalOpen}
        onOpenChange={setJobDescriptionModalOpen}
        jobDescription={jobDescription}
        isExporting={isPreparingExport}
        onReviewInEditor={() => setJobDescriptionModalOpen(false)}
        onDownloadPdf={() => {
          void handleDirectDownload('job_modal');
        }}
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
