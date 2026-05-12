'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, RotateCw, ArrowLeft, Link2, Loader2 } from 'lucide-react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { ALL_TEMPLATES } from './PaywallGuard';

interface PreviewActionBarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onDownloadPdf: () => void;
  onCopyLink: () => void;
  isExporting: boolean;
  isCopyingLink: boolean;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  lastSavedAt?: string | null;
  onBackToList: () => void;
}

export default function PreviewActionBar({
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onDownloadPdf,
  onCopyLink,
  isExporting,
  isCopyingLink,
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
    <div className="flex flex-col gap-3 rounded-xl border border-border/70 bg-surface/30 p-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => {
            setFsmState('RESUME_LIST');
            onBackToList();
          }}
          className="h-8 rounded-md px-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-3.5 w-3.5 opacity-60" />
          Voltar
        </Button>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground">Template</span>
          <select
            value={safeSelectedTemplate}
            onChange={(event) => void handleTemplateSelect(event.target.value)}
            className="h-8 rounded-md border border-border/80 bg-background px-3 text-xs font-semibold text-foreground outline-none transition-colors focus:border-brand/40 focus:ring-1 focus:ring-brand/20 dark:bg-elevated"
          >
            <option value="harvard" className="bg-background text-foreground dark:bg-elevated dark:text-foreground">Harvard</option>
            <option value="minimalist" className="bg-background text-foreground dark:bg-elevated dark:text-foreground">Minimalist</option>
            <option value="professional" className="bg-background text-foreground dark:bg-elevated dark:text-foreground">Professional</option>
            <option value="linkedin" className="bg-background text-foreground dark:bg-elevated dark:text-foreground">LinkedIn</option>
            <option value="modern" className="bg-background text-foreground dark:bg-elevated dark:text-foreground">Modern</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium" aria-live="polite">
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
              {formattedLastSaved ? `Salvo às ${formattedLastSaved}` : 'Tudo salvo'}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onCopyLink}
          disabled={isCopyingLink || isExporting}
          className="h-8 rounded-md px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          {isCopyingLink ? (
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Link2 className="mr-2 h-3.5 w-3.5" />
          )}
          Copiar link
        </Button>

        <Button
          variant="brand"
          size="sm"
          onClick={onDownloadPdf}
          disabled={isExporting}
          className="h-8 rounded-md px-4 text-xs font-bold shadow-sm shadow-brand/20"
        >
          {isExporting ? (
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="mr-2 h-3.5 w-3.5" />
          )}
          Baixar curriculo em PDF
        </Button>
      </div>
    </div>
  );
}
