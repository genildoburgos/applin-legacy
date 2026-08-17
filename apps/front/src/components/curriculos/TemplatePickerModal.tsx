'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Check, Lock } from 'lucide-react';
import { TEMPLATE_REGISTRY } from '@/lib/template-registry';

interface TemplatePickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedTemplate: string;
  onSelect: (template: string) => void;
  canChangeTemplate?: boolean;
}

export function TemplatePickerModal({
  open,
  onOpenChange,
  selectedTemplate,
  onSelect,
  canChangeTemplate = true,
}: TemplatePickerModalProps) {
  const { t } = useSafeTranslation();
  const selectedData = TEMPLATE_REGISTRY.find((t) => t.id === selectedTemplate) ?? TEMPLATE_REGISTRY[0];
  const [thumbErrors, setThumbErrors] = useState<Set<string>>(new Set());
  const [largeError, setLargeError] = useState(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={true}
        className="flex w-[calc(100%-2rem)] max-w-2xl max-h-[85dvh] flex-col rounded-xl border-border bg-elevated p-0 shadow-2xl"
      >
        <div className="shrink-0 px-6 pt-6 pb-2">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base font-semibold tracking-tight">
              {t('canvas.templateModalTitle')}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              {t('canvas.templateModalDesc')}
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto px-6 pb-6 sm:grid-cols-[1fr_1fr]">
          {/* Left: Template list */}
          <div className="space-y-2">
            {TEMPLATE_REGISTRY.map((template) => {
              const isSelected = selectedTemplate === template.id;
              const isLocked = !canChangeTemplate && !isSelected;
              const hasThumbError = thumbErrors.has(template.id);
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => onSelect(template.id)}
                  aria-disabled={isLocked}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all',
                    isSelected
                      ? 'border-brand bg-brand/5 ring-1 ring-brand/20'
                      : isLocked
                      ? 'border-border bg-muted/20 text-muted-foreground hover:border-brand/30 hover:bg-brand/5'
                      : 'border-border hover:border-brand/30 hover:bg-white/2'
                  )}
                >
                  {/* Mini thumbnail */}
                  <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded border border-slate-200/50 bg-white">
                    {hasThumbError ? (
                      <div className="h-full w-full bg-slate-100" />
                    ) : (
                      <Image
                        src={template.thumbnailPath}
                        alt={template.displayName}
                        width={40}
                        height={57}
                        className="h-full w-full object-cover object-top"
                        onError={() => setThumbErrors((prev) => new Set(prev).add(template.id))}
                      />
                    )}
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <p className={cn(
                      'text-sm font-semibold',
                      isSelected ? 'text-brand' : 'text-foreground'
                    )}>
                      {template.displayName}
                    </p>
                    <p className="text-[11px] leading-tight text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                  {isLocked && (
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
                      <Lock size={11} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Large preview — hidden on mobile to prevent overflow */}
          <div className="hidden flex-col items-center justify-center sm:flex">
            <div className="aspect-210/297 w-full max-w-[240px] overflow-hidden rounded-lg border border-slate-200/50 bg-white shadow-lg">
              {largeError ? (
                <div className="h-full w-full bg-slate-100" />
              ) : (
                <Image
                  key={selectedData.id}
                  src={selectedData.largePath}
                  alt={t('canvas.templatePreviewAlt', { name: selectedData.displayName })}
                  width={240}
                  height={340}
                  className="h-full w-full object-cover object-top"
                  onError={() => setLargeError(true)}
                  onLoad={() => setLargeError(false)}
                />
              )}
            </div>
            <p className="mt-3 text-center text-xs font-medium text-muted-foreground">
              {selectedData.displayName}
            </p>
          </div>
        </div>

        {/* Confirm button — sticky at bottom */}
        <div className="shrink-0 border-t border-border px-6 py-4">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="h-10 w-full rounded-md bg-brand text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-brand/90"
          >
            {t('canvas.confirmTemplate')}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
