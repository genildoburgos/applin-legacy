'use client';

import { Button } from '@/components/ui/button';
import { PlusCircle, Search, Zap } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from './EmptyState';
import { useResumeListController } from './resume-list/useResumeListController';
import { ResumeCard } from './resume-list/ResumeCard';
import { ResumeListToolbar } from './resume-list/ResumeListToolbar';
import { DeleteConfirmationModal } from './resume-list/DeleteConfirmationModal';
import { toast } from '@/store/toastStore';
import { ErrorState } from './ErrorState';

export function ResumeListState() {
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
    handleOpenEditor,
    handleDownload,
    initiateDelete,
    confirmDelete,
    cancelDelete,
    resumeToDelete,
    isDeleting,
    refresh,
  } = useResumeListController();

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

  if (!isLoading && rawResumesCount === 0) {
    return <EmptyState />;
  }

  if (error && resumes.length === 0) {
    return <ErrorState error={error} onRetry={refresh} />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl animate-in space-y-8 fade-in duration-500 pb-10">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Meus curriculos</h2>
          <p className="text-sm text-muted-foreground">Gerencie, edite e exporte suas otimizacoes.</p>
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button
            asChild
            variant="outline"
            className="w-full rounded-xl border-brand/30 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand hover:bg-brand/15 sm:w-auto"
          >
            <Link href="/app?state=PAYWALL">
              <Zap size={14} />
              Adquirir Créditos
            </Link>
          </Button>
          <Button
            asChild
            variant="brand"
            className="w-full rounded-xl px-4 py-2 text-sm font-semibold sm:w-auto"
          >
            <Link href="/app?state=NEW_GENERATION">
              <PlusCircle className="h-4 w-4" />
              <span>Novo curriculo</span>
            </Link>
          </Button>
        </div>
      </div>

      <ResumeListToolbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sortBy={sortBy}
        onSortChange={setSortBy}
        filterBy={filterBy}
        onFilterChange={setFilterBy}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-[240px] animate-pulse rounded-2xl border border-border/40 bg-muted/30" />
          ))}
        </div>
      ) : (
        <>
          {resumes.length === 0 ? (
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
                  onOpen={handleOpenEditor}
                  onDownload={onDownload}
                  onDelete={initiateDelete}
                />
              ))}
            </div>
          )}
        </>
      )}

      <DeleteConfirmationModal
        isOpen={!!resumeToDelete}
        resume={resumeToDelete}
        onClose={cancelDelete}
        onConfirm={onConfirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
