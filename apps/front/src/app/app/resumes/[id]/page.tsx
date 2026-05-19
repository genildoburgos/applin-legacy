'use client';

import { useCallback, useEffect, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ReviewModeState from '@/components/app/ReviewModeState';
import ResumeAnalysisView from '@/components/app/ResumeAnalysisView';
import { JobDescriptionModal } from '@/components/app/JobDescriptionModal';
import { useAutoSave } from '@/hooks/useAutoSave';
import { useResumeExport } from '@/hooks/useResumeExport';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { trackEvent } from '@/lib/analytics';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { ContextualCreditPaywall } from '@/components/billing/ContextualCreditPaywall';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { useEditorHeaderStore } from '@/store/editorHeaderStore';
import { PostGenerationSuccessModal } from '@/components/app/PostGenerationSuccessModal';
import { ResumeAnalysis, CandidateProfile } from '@/types';
import { candidateProfileService } from '@/services/candidate-profile.service';

export default function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { id } = use(params);
  const openEditOnLoad = searchParams.get('mode') === 'edit';
  const openAnalysisOnLoad = searchParams.get('analysis') === '1';
  const isGeneratedSuccess = searchParams.get('generated') === '1';
  
  useEffect(() => {
    trackEvent('resume_detail_view', { resumeId: id });
  }, [id]);

  const [isLoading, setIsLoading] = useState(true);
  const [isHarvardPaywallOpen, setIsHarvardPaywallOpen] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [successAnalysis, setSuccessAnalysis] = useState<ResumeAnalysis | null>(null);
  const [baseProfile, setBaseProfile] = useState<CandidateProfile | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [jobDescriptionModalOpen, setJobDescriptionModalOpen] = useState(false);

  // View state
  const [activeView, setActiveView] = useState<'editor' | 'analysis'>('editor');
  const setEditorHeaderActions = useEditorHeaderStore((s) => s.setActions);
  const clearEditorHeaderActions = useEditorHeaderStore((s) => s.clearActions);
  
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

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      try {
        const profile = await candidateProfileService.getOwnProfile();
        if (active && profile) {
          setBaseProfile(profile);
        }
      } catch (error) {
        console.error('Failed to fetch candidate profile', error);
      }
    };
    void fetchProfile();
    return () => { active = false; };
  }, []);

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

  const handleOpenAnalysis = useCallback(() => {
    setActiveView('analysis');
    trackEvent('ver_analise_clicado', { resumeId: id, source: 'editor' });
  }, [id]);

  const handleOpenJobDescription = useCallback(() => {
    setJobDescriptionModalOpen(true);
    trackEvent('ver_vaga_clicado', { resumeId: id, source: 'editor' });
  }, [id]);

  useEffect(() => {
    setEditorHeaderActions({
      selectedTemplate,
      onTemplateChange: (template) => {
        setDraftFields({ selectedTemplate: template });
        persistDraft();
      },
      onTemplateAttempt: handleTemplateAttempt,
      onViewAnalysis: handleOpenAnalysis,
      onEditMode: () => setActiveView('editor'),
      onViewJobDescription: handleOpenJobDescription,
      onCreateNewVersion: handleCreateNewVersion,
      isAnalysisView: activeView === 'analysis',
    });
  }, [
    activeView,
    handleCreateNewVersion,
    handleOpenAnalysis,
    handleOpenJobDescription,
    handleTemplateAttempt,
    persistDraft,
    selectedTemplate,
    setDraftFields,
    setEditorHeaderActions,
  ]);

  useEffect(() => {
    return () => {
      clearEditorHeaderActions();
    };
  }, [clearEditorHeaderActions]);

  // Auto-open analysis view if coming from generation or list action.
  useEffect(() => {
    const cached = sessionStorage.getItem(`analysis_${id}`);
    if (cached) {
      if (isGeneratedSuccess) {
        try {
          setSuccessAnalysis(JSON.parse(cached));
          setIsSuccessModalOpen(true);
        } catch {
          setSuccessAnalysis(null);
        } finally {
          // Clean URL without refresh
          const url = new URL(window.location.href);
          url.searchParams.delete('generated');
          window.history.replaceState({}, '', url.pathname + url.search);
        }
      } else if (openAnalysisOnLoad) {
        setActiveView('analysis');
      }
      return;
    }

    if (openAnalysisOnLoad) {
      setActiveView('analysis');
    }
  }, [id, openAnalysisOnLoad, isGeneratedSuccess]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <LoadingSpinner className="w-8 h-8 text-brand" />
      </div>
    );
  }

  return (
    <>
      {activeView === 'editor' ? (
        <ReviewModeState
          resumeId={id}
          previewData={previewData}
          baseProfileData={baseProfile?.masterData as Record<string, unknown> | undefined}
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
          onViewAnalysis={handleOpenAnalysis}
          onViewJobDescription={handleOpenJobDescription}
          onCreateNewVersion={handleCreateNewVersion}
          openEditOnLoad={openEditOnLoad}
        />
      ) : (
        <ResumeAnalysisView
          resumeId={id}
          previewData={previewData}
          selectedTemplate={selectedTemplate}
          onEditMode={() => setActiveView('editor')}
          onDownloadPdf={() => void handleDirectDownload('analysis_view')}
          isExporting={isPreparingExport}
        />
      )}

      <JobDescriptionModal
        open={jobDescriptionModalOpen}
        onOpenChange={setJobDescriptionModalOpen}
        jobDescription={jobDescription}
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

      <PostGenerationSuccessModal
        open={isSuccessModalOpen}
        onOpenChange={setIsSuccessModalOpen}
        analysis={successAnalysis}
        onReview={() => setIsSuccessModalOpen(false)}
        onViewAnalysis={() => {
          setIsSuccessModalOpen(false);
          setActiveView('analysis');
        }}
        onDownload={() => {
          void handleDirectDownload('success_modal');
        }}
        isExporting={isPreparingExport}
      />
    </>
  );
}
