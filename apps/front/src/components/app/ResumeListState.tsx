'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Search, PlusCircle, Plus, ArrowLeft } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { useResumeListController } from './resume-list/useResumeListController';
import { ResumeCard } from './resume-list/ResumeCard';
import { ResumeListToolbar } from './resume-list/ResumeListToolbar';
import { DeleteConfirmationModal } from './resume-list/DeleteConfirmationModal';
import { toast } from '@/store/toastStore';
import { ErrorState } from './ErrorState';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { NewGenerationState } from './NewGenerationState';
import { GeneratingState } from './GeneratingState';
import { useResumeGeneration } from '@/hooks/useResumeGeneration';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { useIntegratedCheckout } from '@/hooks/useIntegratedCheckout';
import { ContextualCreditPaywall } from '@/components/billing/ContextualCreditPaywall';
import { IntegratedCheckoutSheet } from '@/components/billing/IntegratedCheckoutSheet';
import { usePolling } from '@/hooks/usePolling';

const GENERATION_STATES = new Set(['GENERATING', 'ANALYZING', 'RENDERING']);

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
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const jobDescription = useCurriculosFlowStore((s) => s.jobDescription);
  const setError = useCurriculosFlowStore((s) => s.setError);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);

  const { runGeneration, cancelGeneration } = useResumeGeneration();
  const { offers, isLoading: isBillingLoading, error: billingError } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [contextualPaywallOpen, setContextualPaywallOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 1023px)').matches;
  });
  const [modalViewportHeight, setModalViewportHeight] = useState<string>(() => {
    if (typeof window === 'undefined') return '100dvh';
    const height = window.visualViewport?.height ?? window.innerHeight;
    return `${Math.round(height)}px`;
  });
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

  const openContextualPaywall = useCallback(() => {
    setContextualPaywallOpen(true);
  }, []);

  const handleBuyFromPaywall = useCallback((packageId: string) => {
    void startCheckout(packageId, {
      source: 'contextual_paywall_gemini',
      returnUrl: '/app/resumes?compose=1',
    });
  }, [startCheckout]);

  useEffect(() => {
    if (searchParams.get('compose') !== '1') return;

    setFsmState('NEW_GENERATION');
    setError(null);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsCreateOpen(true);

    const next = new URLSearchParams(searchParams.toString());
    next.delete('compose');
    const query = next.toString();
    router.replace(query ? `/app/resumes?${query}` : '/app/resumes', { scroll: false });
  }, [router, searchParams, setError, setFsmState]);

  useEffect(() => {
    if (!recentResumeId) return;
    const timer = window.setTimeout(() => setRecentResumeId(null), 12000);
    return () => window.clearTimeout(timer);
  }, [recentResumeId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 1023px)');
    const onChange = (event: MediaQueryListEvent) => setIsMobileViewport(event.matches);
    mediaQuery.addEventListener('change', onChange);
    return () => mediaQuery.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateViewportHeight = () => {
      const height = window.visualViewport?.height ?? window.innerHeight;
      setModalViewportHeight(`${Math.round(height)}px`);
    };

    updateViewportHeight();
    window.addEventListener('resize', updateViewportHeight);
    window.visualViewport?.addEventListener('resize', updateViewportHeight);

    return () => {
      window.removeEventListener('resize', updateViewportHeight);
      window.visualViewport?.removeEventListener('resize', updateViewportHeight);
    };
  }, []);

  const onConfirmDelete = async () => {
    const result = await confirmDelete();
    if (result?.success) {
      toast.success('Curriculo excluido com sucesso.');
    } else if (result?.error) {
      toast.error(result.error);
    }
  };

  const onDownload = async (id: string) => {
    const result = await handleDownload(id);
    if (!result.success && result.error) {
      toast.error(result.error);
    }
  };

  const openCreateFlow = () => {
    setError(null);
    setFsmState('NEW_GENERATION');
    setIsCreateOpen(true);
  };

  const openRegeneration = (resume: (typeof resumes)[number]) => {
    prepareRegeneration(resume);
    setIsCreateOpen(true);
  };

  const handleRequestGeneration = useCallback(async () => {
    if (!credits || credits <= 0) {
      setIsCreateOpen(false);
      openContextualPaywall();
      return;
    }

    const trimmedJob = jobDescription.trim();
    if (!trimmedJob) {
      setError('A descricao da vaga e obrigatoria para a geracao.');
      return;
    }

    await runGeneration(
      () => {
        setIsCreateOpen(false);
        openContextualPaywall();
      },
      undefined,
      async ({ resumeId }) => {
        await refresh();
        setSearchTerm('');
        setSortBy('latest');
        setFsmState('RESUME_LIST');
        setRecentResumeId(resumeId);
        setIsCreateOpen(false);
        toast.success('Curriculo gerado e adicionado a sua lista.');
      }
    );
  }, [
    credits,
    jobDescription,
    runGeneration,
    refresh,
    setSearchTerm,
    setSortBy,
    setFsmState,
    setError,
    openContextualPaywall,
  ]);

  const isGenerating = GENERATION_STATES.has(fsmState);
  const creditsCtaLabel = `${credits} ${credits === 1 ? 'crédito' : 'créditos'}`;
  const creationContent = useMemo(
    () =>
      isGenerating ? (
        <div className="px-4 py-6 sm:px-6">
          <GeneratingState fsmState={fsmState} onCancel={cancelGeneration} />
        </div>
      ) : (
        <NewGenerationState onGenerate={() => void handleRequestGeneration()} />
      ),
    [cancelGeneration, fsmState, handleRequestGeneration, isGenerating]
  );

  const handleCreateContainerOpenChange = (open: boolean) => {
    setIsCreateOpen(open);
    if (!open && isGenerating) {
      cancelGeneration();
      setFsmState('RESUME_LIST');
    }
  };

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

      {isMobileViewport ? (
        <Sheet open={isCreateOpen} onOpenChange={handleCreateContainerOpenChange}>
          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="data-[side=bottom]:!h-dvh data-[side=bottom]:!max-h-dvh w-full max-w-none overflow-hidden border-t border-border p-0"
            style={{ height: modalViewportHeight, maxHeight: modalViewportHeight }}
          >
            <div className="flex h-full min-h-0 flex-col">
              <SheetHeader className="border-b border-border/50 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <SheetClose asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-lg border-border/70 bg-background px-3 font-medium shadow-sm"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Voltar
                    </Button>
                  </SheetClose>
                  <SheetTitle className="text-lg font-semibold">Novo Currículo</SheetTitle>
                </div>
              </SheetHeader>
              <div className="min-h-0 flex-1 overflow-y-auto">{creationContent}</div>
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isCreateOpen} onOpenChange={handleCreateContainerOpenChange}>
          <DialogContent
            showCloseButton={false}
            className="inset-0 left-0 top-0 h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 overflow-hidden rounded-none border-0 p-0 ring-0 sm:max-w-none"
            style={{ height: modalViewportHeight, maxHeight: modalViewportHeight }}
          >
            <div className="flex h-full min-h-0 flex-col">
              <DialogHeader className="border-b border-border/50 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-lg border-border/70 bg-background px-3 font-medium shadow-sm"
                    onClick={() => setIsCreateOpen(false)}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Voltar
                  </Button>
                  <DialogTitle className="text-lg font-semibold">Novo Currículo</DialogTitle>
                </div>
              </DialogHeader>
              <div className="min-h-0 flex-1 overflow-y-auto">{creationContent}</div>
            </div>
          </DialogContent>
        </Dialog>
      )}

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
