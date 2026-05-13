'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Search, PlusCircle, Plus } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { useResumeListController } from './resume-list/useResumeListController';
import { ResumeCard } from './resume-list/ResumeCard';
import { ResumeListToolbar } from './resume-list/ResumeListToolbar';
import { DeleteConfirmationModal } from './resume-list/DeleteConfirmationModal';
import { AnalysisModal } from './AnalysisModal';
import { toast } from '@/store/toastStore';
import { ErrorState } from './ErrorState';
import { useAuthStore } from '@/store/authStore';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { usePostGenerationAnalysis } from '@/hooks/usePostGenerationAnalysis';
import { ContextualCreditPaywall } from '@/components/billing/ContextualCreditPaywall';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { usePolling } from '@/hooks/usePolling';
import { trackEvent } from '@/lib/analytics';

export function ResumeListState() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    resumes,
    rawResumesCount,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    sortBy,
    setSortBy,
    handleView,
    handleEdit,
    prepareRegeneration,
    handleDownload,
    initiateDelete,
    confirmDelete,
    cancelDelete,
    resumeToDelete,
    isDeleting,
    refresh,
  } = useResumeListController();

  const user = useAuthStore((s) => s.user);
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

  const {
    analysisModalOpen,
    setAnalysisModalOpen,
    analysis,
    analysisResumeId,
    isLoadingAnalysis,
    generatedResumeId,
    openAnalysisForResume,
  } = usePostGenerationAnalysis();

  const [contextualPaywallOpen, setContextualPaywallOpen] = useState(false);
  const [recentResumeId, setRecentResumeId] = useState<string | null>(null);

  usePolling(
    async () => {
      await fetchCredits();
    },
    {
      enabled: !!user,
      strategy: 60000,
    }
  );

  // Use generatedResumeId from post-generation flow to highlight the card
  useEffect(() => {
    if (!generatedResumeId) return;
    const syncTimer = window.setTimeout(() => setRecentResumeId(generatedResumeId), 0);
    return () => window.clearTimeout(syncTimer);
  }, [generatedResumeId]);

  // Handle backward compatibility: ?compose=1 redirects to /app/resumes/new
  useEffect(() => {
    if (searchParams.get('compose') !== '1') return;

    const next = new URLSearchParams(searchParams.toString());
    next.delete('compose');
    next.delete('action');
    const query = next.toString();
    router.replace(query ? `/app/resumes/new?${query}` : '/app/resumes/new');
  }, [router, searchParams]);

  useEffect(() => {
    if (!recentResumeId) return;
    const timer = window.setTimeout(() => setRecentResumeId(null), 12000);
    return () => window.clearTimeout(timer);
  }, [recentResumeId]);

  const handleBuyFromPaywall = useCallback((packageId: string) => {
    void startCheckout(packageId, {
      source: 'contextual_paywall_gemini',
      returnUrl: '/app/resumes/new',
    });
  }, [startCheckout]);

  const onConfirmDelete = async () => {
    const result = await confirmDelete();
    if (result?.success) {
      toast.success('Currículo excluído com sucesso.');
    } else if (result?.error) {
      toast.error(result.error);
    }
  };

  const onDownload = useCallback(async (id: string) => {
    const result = await handleDownload(id);
    if (!result.success && result.error) {
      toast.error(result.error);
    }
  }, [handleDownload]);

  const openCreateFlow = () => {
    router.push('/app/resumes/new');
  };

  const openRegeneration = (resume: (typeof resumes)[number]) => {
    prepareRegeneration(resume);
    router.push('/app/resumes/new');
  };

  const handleViewAnalysis = useCallback(async (resumeId: string) => {
    trackEvent('ver_analise_clicado', { resumeId });
    await openAnalysisForResume(resumeId);
  }, [openAnalysisForResume]);

  const handleAnalysisDownloadPdf = useCallback(async () => {
    if (!analysisResumeId) return;
    trackEvent('clicou_baixar_pdf', { resumeId: analysisResumeId, source: 'analysis_modal' });
    setAnalysisModalOpen(false);
    await onDownload(analysisResumeId);
  }, [analysisResumeId, setAnalysisModalOpen, onDownload]);

  const handleAnalysisReviewInEditor = useCallback(() => {
    if (!analysisResumeId) return;
    trackEvent('clicou_revisar_no_editor', { resumeId: analysisResumeId });
    setAnalysisModalOpen(false);
    router.push(`/app/resumes/${analysisResumeId}?mode=edit`);
  }, [analysisResumeId, setAnalysisModalOpen, router]);

  const creditsCtaLabel = `${credits} ${credits === 1 ? 'crédito' : 'créditos'}`;

  return (
    <>
      <div className="mx-auto w-full max-w-7xl animate-in space-y-8 pb-12 fade-in duration-700">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Seus currículos
            </h1>
            <p className="text-sm text-muted-foreground max-w-lg">
              Baixe o PDF final, compare com seu currículo antigo e use os{' '}
              <Link
                href="/app/account?tab=billing&confirmPlans=1&plansSource=resumes_header_copy"
                className="font-semibold text-brand underline-offset-4 hover:underline"
              >
                planos
              </Link>{' '}
              para adaptar novas vagas com créditos.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="lg"
              className="h-10 rounded-lg px-4 text-xs font-bold uppercase tracking-widest"
              asChild
            >
              <Link
                href="/app/account?tab=billing&confirmPlans=1&plansSource=resumes_credits_button"
                aria-label={`${creditsCtaLabel}. Comprar mais créditos`}
              >
                <Plus size={14} className="mr-2 opacity-70" />
                {creditsCtaLabel}
              </Link>
            </Button>
            <Button
              variant="brand"
              size="lg"
              className="h-10 rounded-lg px-5 text-xs font-bold uppercase tracking-widest shadow-xl shadow-brand/10"
              onClick={openCreateFlow}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              <span>Novo currículo</span>
            </Button>
          </div>
        </div>

        {error && rawResumesCount === 0 && !isLoading ? (
          <ErrorState error={error} onRetry={refresh} />
        ) : null}

        {error && resumes.length === 0 && rawResumesCount > 0 ? (
          <ErrorState error={error} onRetry={refresh} />
        ) : null}

        {rawResumesCount > 0 ? (
          <ResumeListToolbar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
        ) : null}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-[240px] animate-pulse rounded-2xl border border-white/8 bg-muted/15" />
            ))}
          </div>
        ) : rawResumesCount === 0 ? (
          <EmptyState onCreateNew={openCreateFlow} />
        ) : resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/50 bg-muted/5 py-20 text-center">
            <div className="mb-4 rounded-full bg-muted/10 p-4">
              <Search className="text-muted-foreground/40" size={32} />
            </div>
            <p className="font-semibold text-muted-foreground">Nenhum resultado encontrado</p>
            <p className="mb-6 text-sm text-muted-foreground/60">Tente ajustar seus termos de busca.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchTerm('');
              }}
              className="rounded-full"
            >
              Limpar busca
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume) => (
              <ResumeCard
                key={resume.id}
                resume={resume}
                onView={handleView}
                onEdit={handleEdit}
                onDownload={onDownload}
                onDelete={initiateDelete}
                onRegenerate={openRegeneration}
                onViewAnalysis={handleViewAnalysis}
                hasAnalysis={true}
                isHighlighted={recentResumeId === resume.id}
              />
            ))}
          </div>
        )}

        <DeleteConfirmationModal
          isOpen={!!resumeToDelete}
          resume={resumeToDelete}
          onClose={cancelDelete}
          onConfirm={onConfirmDelete}
          isLoading={isDeleting}
        />
      </div>

      {/* Analysis Modal */}
      <AnalysisModal
        open={analysisModalOpen}
        onOpenChange={setAnalysisModalOpen}
        analysis={analysis}
        resumeId={analysisResumeId ?? ''}
        isLoading={isLoadingAnalysis}
        onReviewInEditor={handleAnalysisReviewInEditor}
        onDownloadPdf={() => void handleAnalysisDownloadPdf()}
      />

      {/* Paywall & Checkout (still needed for credits flow) */}
      <ContextualCreditPaywall
        open={contextualPaywallOpen}
        onOpenChange={setContextualPaywallOpen}
        reason="gemini"
        credits={credits}
        creditsExpiry={creditsExpiry}
        offers={offers}
        isLoadingOffers={isBillingLoading}
        offersError={billingError}
        isProcessingPackage={isProcessingPackage}
        onBuyPackage={handleBuyFromPaywall}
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
