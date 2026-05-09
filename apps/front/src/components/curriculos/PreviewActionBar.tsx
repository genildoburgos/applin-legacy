'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Layout, Download, CheckCircle2, RotateCw, ArrowLeft, RefreshCcw } from 'lucide-react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { ALL_TEMPLATES } from './PaywallGuard';

interface PreviewActionBarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onExport: () => void;
  onRegenerate: () => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  lastSavedAt?: string | null;
  onBackToList: () => void;
}

export default function PreviewActionBar({
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onExport,
  onRegenerate,
  isSaving,
  hasUnsavedEdits,
  lastSavedAt,
  onBackToList,
}: PreviewActionBarProps) {
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const safeSelectedTemplate = ALL_TEMPLATES.includes(selectedTemplate as (typeof ALL_TEMPLATES)[number])
    ? selectedTemplate
    : 'harvard';

  useEffect(() => {
    if (selectedTemplate !== safeSelectedTemplate) {
      onTemplateChange(safeSelectedTemplate);
    }
  }, [onTemplateChange, safeSelectedTemplate, selectedTemplate]);

  const formattedLastSaved = lastSavedAt
    ? new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(lastSavedAt))
    : null;

  const handleTemplateSelect = async (template: string) => {
    if (onTemplateAttempt) {
      const isAllowed = await onTemplateAttempt(template);
      if (!isAllowed) return;
    }
    onTemplateChange(template);
  };

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface/50 p-3 backdrop-blur-sm md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => {
            setFsmState('RESUME_LIST');
            onBackToList();
          }}
          className="h-8 rounded-md px-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-3.5 w-3.5 opacity-60" />
          Voltar
        </Button>

        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">Template</span>
          <select
            value={safeSelectedTemplate}
            onChange={(event) => void handleTemplateSelect(event.target.value)}
            className="h-8 rounded-md border border-border bg-white/5 px-3 text-[11px] font-bold uppercase tracking-widest text-foreground outline-none transition-all focus:border-brand/40 focus:ring-1 focus:ring-brand/20"
          >
            <option value="harvard">Harvard</option>
            <option value="minimalist">Minimalist</option>
            <option value="professional">Professional</option>
            <option value="linkedin">LinkedIn</option>
            <option value="modern">Modern</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest" aria-live="polite">
          {isSaving ? (
            <span className="flex items-center gap-2 text-brand">
              <RotateCw className="h-3 w-3 animate-spin" />
              Salvando
            </span>
          ) : hasUnsavedEdits ? (
            <span className="text-muted-foreground/40">
              Alterações pendentes
            </span>
          ) : (
            <span className="text-emerald-500/80">
              Salvo {formattedLastSaved && `as ${formattedLastSaved}`}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onRegenerate} 
          className="h-8 rounded-md px-4 text-[11px] font-bold uppercase tracking-widest opacity-60 hover:opacity-100"
        >
          <RefreshCcw className="mr-2 h-3.5 w-3.5" />
          Regenerar link
        </Button>

        <Button
          variant="brand"
          size="sm"
          onClick={onExport}
          className="h-8 rounded-md px-5 text-[11px] font-bold uppercase tracking-widest shadow-lg shadow-brand/10"
        >
          <Download className="mr-2 h-3.5 w-3.5" />
          Exportar PDF
        </Button>
      </div>
    </div>
  );
}
