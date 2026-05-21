'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ALL_TEMPLATES } from './PaywallGuard';
import { TemplatePickerModal } from './TemplatePickerModal';

interface CompactToolbarProps {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onViewAnalysis?: () => void;
  onViewJobDescription?: () => void;
  onCreateNewVersion?: () => void;
}

export default function CompactToolbar({
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onViewAnalysis,
  onViewJobDescription,
  onCreateNewVersion,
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

  return (
    <>
      {/* Action card - single row with clear separation */}
      <div className="rounded-xl border border-border/70 bg-surface/30 p-2.5">
        <div className="grid grid-cols-2 gap-1.5 md:grid-cols-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTemplatePickerOpen(true)}
            className="h-auto min-h-8 w-full min-w-0 shrink whitespace-normal break-words px-2 py-1.5 text-center text-xs font-medium leading-tight text-muted-foreground hover:text-brand"
          >
            Trocar Template
          </Button>

          {onViewAnalysis && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewAnalysis}
              className="h-auto min-h-8 w-full min-w-0 shrink whitespace-normal break-words px-2 py-1.5 text-center text-xs font-medium leading-tight text-muted-foreground hover:text-brand"
            >
              Ver análise
            </Button>
          )}
          {onViewJobDescription && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewJobDescription}
              className="h-auto min-h-8 w-full min-w-0 shrink whitespace-normal break-words px-2 py-1.5 text-center text-xs font-medium leading-tight text-muted-foreground hover:text-brand"
            >
              Ver vaga
            </Button>
          )}
          {onCreateNewVersion && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onCreateNewVersion}
              className="h-auto min-h-8 w-full min-w-0 shrink whitespace-normal break-words px-2 py-1.5 text-center text-xs font-medium leading-tight text-muted-foreground hover:text-brand"
            >
              Gerar nova versão
            </Button>
          )}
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
