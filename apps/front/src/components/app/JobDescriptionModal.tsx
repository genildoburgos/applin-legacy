'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { AlertCircle } from 'lucide-react';

interface JobDescriptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobDescription?: string;
}

export function JobDescriptionModal({
  open,
  onOpenChange,
  jobDescription,
}: JobDescriptionModalProps) {
  const normalizedJobDescription = jobDescription?.trim() ?? '';
  const hasJobDescription = normalizedJobDescription.length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92vh] w-[calc(100%-2rem)] max-w-3xl flex-col overflow-hidden rounded-xl border-border bg-elevated p-0 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-lg font-semibold tracking-tight">
              Vaga utilizada
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Confira a descricao da vaga usada para gerar este curriculo.
            </DialogDescription>
          </DialogHeader>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="ml-4 shrink-0 rounded-sm p-1 text-muted-foreground/70 transition-colors hover:text-foreground"
            aria-label="Fechar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {hasJobDescription ? (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
              {normalizedJobDescription}
            </p>
          ) : (
            <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 text-center">
              <AlertCircle className="h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm font-medium text-foreground">
                Vaga indisponivel
              </p>
              <p className="max-w-md text-xs text-muted-foreground">
                Nao encontramos a descricao da vaga para este curriculo.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
