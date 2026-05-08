'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Search, PlusCircle, Zap, ArrowRight } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { useResumeListController } from './resume-list/useResumeListController';
import { ResumeCard } from './resume-list/ResumeCard';
import { ResumeListToolbar } from './resume-list/ResumeListToolbar';
import { DeleteConfirmationModal } from './resume-list/DeleteConfirmationModal';
import { toast } from '@/store/toastStore';
import { ErrorState } from './ErrorState';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { NewGenerationState } from './NewGenerationState';
import { GeneratingState } from './GeneratingState';
import { useResumeGeneration } from '@/hooks/useResumeGeneration';
import { useAuthStore } from '@/store/authStore';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { FeatureLockModal, FeatureLockReason } from './Modals';
import { canUsePremiumTemplates } from '@/components/curriculos/PaywallGuard';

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
    filterBy,
    setFilterBy,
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

  const credits = useAuthStore((s) => s.credits);
  const isPaidUser = useAuthStore((s) => s.isPaidUser);
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const jobDescription = useCurriculosFlowStore((s) => s.jobDescription);
  const targetLanguage = useCurriculosFlowStore((s) => s.targetLanguage);
  const setError = useCurriculosFlowStore((s) => s.setError);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);

  const { runGeneration, cancelGeneration } = useResumeGeneration();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 1023px)').matches;
  });
  const [recentResumeId, setRecentResumeId] = useState<string | null>(null);
  const [featureLockReason, setFeatureLockReason] = useState<FeatureLockReason | null>(null);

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
      router.push('/app/account/billing');
      return;
    }

    if (!canUsePremiumTemplates(isPaidUser) && targetLanguage !== 'pt') {
      setFeatureLockReason('language');
      return;
    }

    const trimmedJob = jobDescription.trim();
    if (!trimmedJob) {
      setError('A descricao da vaga e obrigatoria para a geracao.');
      return;
    }

    await runGeneration(
      (reason) => setFeatureLockReason(reason),
      () => {
        setIsCreateOpen(false);
        router.push('/app/account/billing');
      },
      undefined,
      async ({ resumeId }) => {
        await refresh();
        setSearchTerm('');
        setSortBy('latest');
        setFilterBy('all');
        setFsmState('RESUME_LIST');
        setRecentResumeId(resumeId);
        setIsCreateOpen(false);
        toast.success('Curriculo gerado e adicionado a sua lista.');
      }
    );
  }, [
    credits,
    isPaidUser,
    targetLanguage,
    jobDescription,
    runGeneration,
    refresh,
    setSearchTerm,
    setSortBy,
    setFilterBy,
    setFsmState,
    setError,
    router,
  ]);

  const isGenerating = GENERATION_STATES.has(fsmState);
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
      <div className="mx-auto w-full max-w-7xl animate-in space-y-8 fade-in duration-500 pb-10">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground/80">Dashboard</p>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="rounded-lg text-muted-foreground hover:text-foreground"
            >
              <Link href="/app/account/billing">
                <Zap size={14} />
                Creditos e planos
              </Link>
            </Button>
          </div>

          <section className="rounded-2xl border border-white/8 bg-card/70 px-6 py-8 sm:px-8 sm:py-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  Crie curriculos otimizados para ATS.
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Organize suas versoes, refine cada candidatura e exporte com consistencia em um unico workspace.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Button
                  variant="brand"
                  size="lg"
                  className="w-full rounded-xl px-5 font-semibold sm:w-auto"
                  onClick={openCreateFlow}
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Criar resume</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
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
            filterBy={filterBy}
            onFilterChange={setFilterBy}
          />
        ) : null}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-[240px] animate-pulse rounded-2xl border border-white/8 bg-muted/15" />
            ))}
          </div>
        ) : rawResumesCount === 0 ? (
          <EmptyState onCreateNew={openCreateFlow} />
        ) : resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/60 bg-muted/5 py-24 text-center">
            <div className="mb-4 rounded-full bg-muted/10 p-4">
              <Search className="text-muted-foreground/40" size={32} />
            </div>
            <p className="font-semibold text-muted-foreground">Nenhum resultado encontrado</p>
            <p className="mb-6 text-sm text-muted-foreground/60">Tente ajustar seus termos de busca ou filtros.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setFilterBy('all');
              }}
              className="rounded-full"
            >
              Limpar filtros
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
            className="h-dvh w-full max-w-none overflow-y-auto border-t border-border p-0 sm:h-[92dvh]"
          >
            <SheetHeader className="border-b border-border px-5 py-4 sm:px-6">
              <SheetTitle>Geracao de curriculo</SheetTitle>
              <SheetDescription>
                Preencha os dados da vaga e gere uma nova versao sem sair da area de Curriculos.
              </SheetDescription>
            </SheetHeader>
            <div className="min-h-[calc(100dvh-78px)]">{creationContent}</div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isCreateOpen} onOpenChange={handleCreateContainerOpenChange}>
          <DialogContent className="h-[90dvh] max-w-[1120px] overflow-hidden p-0">
            <DialogHeader className="border-b border-border px-5 py-4 sm:px-6">
              <DialogTitle>Geracao de curriculo</DialogTitle>
              <DialogDescription>
                Preencha os dados da vaga e gere uma nova versao sem sair da area de Curriculos.
              </DialogDescription>
            </DialogHeader>
            <div className="h-[calc(90dvh-78px)] overflow-y-auto">{creationContent}</div>
          </DialogContent>
        </Dialog>
      )}

      <FeatureLockModal
        reason={featureLockReason}
        onClose={() => setFeatureLockReason(null)}
        onGoToPlans={() => {
          setFeatureLockReason(null);
          setIsCreateOpen(false);
          router.push('/app/account/billing');
        }}
      />
    </>
  );
}
