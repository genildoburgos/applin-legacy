'use client';

import { Button } from '@/components/ui/button';
import { Pencil, Layout, Download, CheckCircle2, RotateCw } from 'lucide-react';

interface PreviewActionBarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onEdit: () => void;
  onExport: () => void;
  isSaving: boolean;
  hasUnsavedEdits: boolean;
  isExporting: boolean;
  credits: number;
  lastSavedAt?: string | null;
}

export default function PreviewActionBar({
  selectedTemplate,
  onTemplateChange,
  onEdit,
  onExport,
  isSaving,
  hasUnsavedEdits,
  isExporting,
  credits,
  lastSavedAt,
}: PreviewActionBarProps) {
  const formattedLastSaved = lastSavedAt
    ? new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(lastSavedAt))
    : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Layout className="h-4 w-4 text-muted-foreground" />
          <select
            value={selectedTemplate}
            onChange={(event) => onTemplateChange(event.target.value)}
            className="h-9 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground outline-none focus:ring-1 focus:ring-brand"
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

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onEdit} className="flex items-center gap-2">
          <Pencil className="h-4 w-4" />
          Editar dados
        </Button>

        <Button
          variant="default"
          size="sm"
          onClick={onExport}
          disabled={credits <= 0 || isExporting}
          className="flex items-center gap-2 bg-brand text-brand-foreground hover:opacity-90"
        >
          {isExporting ? (
            <>
              <RotateCw className="h-4 w-4 animate-spin" />
              Exportando...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Exportar PDF
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
