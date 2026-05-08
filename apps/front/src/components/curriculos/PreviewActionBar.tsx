'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Layout, Download, CheckCircle2, RotateCw, ArrowLeft, RefreshCcw } from 'lucide-react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { ALL_TEMPLATES } from './PaywallGuard';

interface PreviewActionBarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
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

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => {
            setFsmState('RESUME_LIST');
            onBackToList();
          }}
          className="mr-2 gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para meus currículos
        </Button>

        <div className="flex items-center gap-2">
          <Layout className="h-4 w-4 text-muted-foreground" />
          <select
            value={safeSelectedTemplate}
            onChange={(event) => onTemplateChange(event.target.value)}
            className="h-9 min-w-0 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground outline-none focus:ring-1 focus:ring-brand"
          >
            <option value="harvard">Harvard</option>
            <option value="minimalist">Minimalist</option>
            <option value="professional">Professional</option>
            <option value="linkedin">LinkedIn</option>
            <option value="modern">Modern</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs" aria-live="polite">
          {isSaving ? (
            <span className="flex items-center gap-1.5 font-medium text-brand">
              <RotateCw className="h-3 w-3 animate-spin" />
              Salvando...
            </span>
          ) : hasUnsavedEdits ? (
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <CheckCircle2 className="h-3 w-3 opacity-50" />
              Alteracoes pendentes
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-brand">
              <CheckCircle2 className="h-3 w-3" />
              Salvo {formattedLastSaved && `(as ${formattedLastSaved})`}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button variant="outline" size="sm" onClick={onRegenerate} className="w-full gap-2 sm:w-auto">
          <RefreshCcw className="h-4 w-4" />
          Regenerar link
        </Button>

        <Button
          variant="brand"
          size="sm"
          onClick={onExport}
          className="w-full gap-2 sm:w-auto"
          title="Baixar currículo em PDF"
          aria-label="Abrir modal de exportacao em PDF"
        >
          <Download className="h-4 w-4" />
          Baixar currículo em PDF
        </Button>
      </div>
    </div>
  );
}
