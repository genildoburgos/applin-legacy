'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Link2, Loader2 } from 'lucide-react';
import { ALL_TEMPLATES } from './PaywallGuard';
import { TemplatePickerModal } from './TemplatePickerModal';

interface CompactToolbarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onFlushSave?: () => Promise<void> | void;
  onDownloadPdf: () => void;
  onCopyLink: () => void;
  isExporting: boolean;
  isCopyingLink: boolean;
  onViewAnalysis?: () => void;
}

export default function CompactToolbar({
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onFlushSave,
  onDownloadPdf,
  onCopyLink,
  isExporting,
  isCopyingLink,
  onViewAnalysis,
}: CompactToolbarProps) {
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);

  const safeSelectedTemplate = ALL_TEMPLATES.includes(
    selectedTemplate as (typeof ALL_TEMPLATES)[number]
  )
    ? selectedTemplate
    : 'harvard';

  useEffect(() => {
    if (selectedTemplate !== safeSelectedTemplate) {
      onTemplateChange(safeSelectedTemplate);
    }
  }, [onTemplateChange, safeSelectedTemplate, selectedTemplate]);

  const handleTemplateSelect = async (template: string) => {
    if (onTemplateAttempt) {
      const isAllowed = await onTemplateAttempt(template);
      if (!isAllowed) return;
    }
    onTemplateChange(template);
  };

  const handleCopyLink = async () => {
    await onFlushSave?.();
    onCopyLink();
  };

  const handleDownloadPdf = async () => {
    await onFlushSave?.();
    onDownloadPdf();
  };

  return (
    <>
      {/* Action card - single row with clear separation */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-surface/30 p-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTemplatePickerOpen(true)}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-brand"
          >
            Trocar Template
          </button>

          {onViewAnalysis && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewAnalysis}
              className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:text-brand"
            >
              Ver análise
            </Button>
          )}

        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void handleCopyLink()}
            disabled={isCopyingLink || isExporting}
            className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            {isCopyingLink ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Link2 className="mr-1.5 h-3.5 w-3.5" />
            )}
            Copiar link
          </Button>

          <Button
            variant="brand"
            size="sm"
            onClick={() => void handleDownloadPdf()}
            disabled={isExporting}
            className="h-7 rounded-md px-3 text-xs font-bold shadow-sm shadow-brand/20"
          >
            {isExporting ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="mr-1.5 h-3.5 w-3.5" />
            )}
            Baixar PDF
          </Button>
        </div>
      </div>

      <TemplatePickerModal
        open={templatePickerOpen}
        onOpenChange={setTemplatePickerOpen}
        selectedTemplate={safeSelectedTemplate}
        onSelect={(template) => void handleTemplateSelect(template)}
      />
    </>
  );
}
