'use client';

import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import PaywallGuard from '@/components/curriculos/PaywallGuard';
import { AccountPlan } from '@/types';

interface ResultsGalleryProps {
  isReady: boolean;
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern';
  onTemplateChange: (template: 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern') => void;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  lastSavedAt: string | null;
  credits: number;
  accountPlan: AccountPlan | null;
  isExporting: boolean;
  onExport: () => void;
}

export default function ResultsGallery({
  isReady,
  resumeId,
  previewData,
  selectedTemplate,
  onTemplateChange,
  onApplyEdits,
  isSaving,
  hasUnsavedEdits,
  lastSavedAt,
  credits,
  accountPlan,
  isExporting,
  onExport,
}: ResultsGalleryProps) {
  return (
    <section className="bg-background pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold uppercase tracking-[0.2em] text-foreground">Sua versão adaptada está pronta para revisão.</h2>
          <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {isReady ? 'Preview fiel do currículo' : 'Aguardando sincronização'}
          </span>
        </div>

        {!isReady ? (
          <div className="rounded-xl border border-border bg-muted/30 p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Seu preview otimizado aparecerá aqui após autenticação e sincronização da vaga.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData}
              selectedTemplate={selectedTemplate}
              onTemplateChange={onTemplateChange}
              onApplyEdits={onApplyEdits}
              isSaving={isSaving}
              hasUnsavedEdits={hasUnsavedEdits}
              lastSavedAt={lastSavedAt}
            />

            <PaywallGuard credits={credits} accountPlan={accountPlan} selectedTemplate={selectedTemplate} />

            <button
              type="button"
              onClick={onExport}
              disabled={!resumeId || !previewData || credits <= 0 || isExporting}
              className="h-12 w-full rounded-lg bg-brand px-4 text-sm font-bold text-brand-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExporting ? 'Gerando PDF...' : 'Exportar PDF final'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
