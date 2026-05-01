'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Copy, Download, Loader2, Check, RefreshCw, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ExportResumeModalProps {
  open: boolean;
  onClose: () => void;
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  shareUrl: string | null;
  expiresAt: string | null;
  isPreparing: boolean;
  isCopying: boolean;
  onCopyLink: () => void;
  onDownload: () => void;
  onRegenerate: () => void;
}

export default function ExportResumeModal({
  open,
  onClose,
  resumeId,
  previewData,
  shareUrl,
  expiresAt,
  isPreparing,
  isCopying,
  onCopyLink,
  onDownload,
  onRegenerate,
}: ExportResumeModalProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    const interval = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(interval);
  }, [open]);

  const isExpired = expiresAt ? new Date(expiresAt).getTime() <= now : false;

  const handleCopy = () => {
    onCopyLink();
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDismissAttempt = () => {
    const confirmed = window.confirm('Deseja sair sem concluir o download?');
    if (confirmed) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(value) => !value && handleDismissAttempt()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-[95vw] overflow-hidden rounded-2xl border-border bg-background p-0 shadow-2xl sm:max-w-[620px]"
        onInteractOutside={(event) => {
          event.preventDefault();
          handleDismissAttempt();
        }}
        onEscapeKeyDown={(event) => {
          event.preventDefault();
          handleDismissAttempt();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-brand/10 p-2 text-brand">
              <FileText className="h-5 w-5" />
            </div>
            <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
              Exportar Currículo
            </DialogTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8 rounded-full text-muted-foreground hover:bg-accent"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-col items-center gap-6 p-6">
          {/* Preview Container - Simplified */}
          <div className="relative aspect-[1/1.4] w-full max-w-[280px] overflow-hidden rounded-xl border border-border bg-muted/30 shadow-sm">
            {isPreparing ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-background/60 backdrop-blur-[2px]">
                <Loader2 className="h-8 w-8 animate-spin text-brand" />
                <p className="text-xs font-medium text-muted-foreground">Preparando PDF...</p>
              </div>
            ) : isExpired ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-background/90 p-6 text-center">
                <div className="rounded-full bg-amber-500/10 p-3">
                  <RefreshCw className="h-5 w-5 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">Link expirado</p>
                  <p className="text-[10px] leading-relaxed text-muted-foreground">
                    Os links de download expiram em 15 minutos por segurança.
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={onRegenerate}
                  className="mt-2 bg-brand text-brand-foreground hover:opacity-90"
                >
                  Gerar novo link
                </Button>
              </div>
            ) : null}

            <div
              className={cn(
                'h-full w-full transition-opacity duration-300',
                (isPreparing || isExpired) ? 'opacity-20 grayscale' : 'opacity-100'
              )}
            >
                <div className="pointer-events-none h-full w-full bg-white p-5">
                  <div className="h-full w-full rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="mb-4 flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-slate-200" />
                        <div className="space-y-1.5">
                          <div className="h-2.5 w-20 rounded bg-slate-700/90" />
                          <div className="h-2 w-16 rounded bg-slate-300" />
                        </div>
                      </div>
                      <div className="h-5 rounded-full bg-brand/20 px-2 py-1 text-[8px] font-semibold text-brand">
                        ATS READY
                      </div>
                    </div>

                    <div className="mb-4 space-y-2">
                      <div className="h-2 w-full rounded bg-slate-200" />
                      <div className="h-2 w-10/12 rounded bg-slate-200" />
                    </div>

                    <div className="mb-2 h-2 w-16 rounded bg-slate-400" />
                    <div className="mb-4 space-y-1.5">
                      <div className="h-2 w-full rounded bg-slate-200" />
                      <div className="h-2 w-11/12 rounded bg-slate-200" />
                      <div className="h-2 w-9/12 rounded bg-slate-200" />
                    </div>

                    <div className="mb-2 h-2 w-14 rounded bg-slate-400" />
                    <div className="mb-4 grid grid-cols-2 gap-1.5">
                      <div className="h-5 rounded bg-slate-100" />
                      <div className="h-5 rounded bg-slate-100" />
                      <div className="h-5 rounded bg-slate-100" />
                      <div className="h-5 rounded bg-slate-100" />
                    </div>

                    <div className="mt-auto h-6 rounded bg-slate-900/90" />
                    {resumeId || previewData ? (
                      <p className="mt-3 text-center text-[10px] font-medium text-slate-500">Prévia ilustrativa do PDF final</p>
                    ) : null}
                  </div>
                </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid w-full grid-cols-2 gap-4">
            <button
              onClick={handleCopy}
              disabled={isPreparing || isExpired || !shareUrl || isCopying}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 transition-all hover:bg-accent hover:border-brand/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="rounded-full bg-secondary p-3 transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                {isCopying ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isCopied ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </div>
              <span className="text-xs font-semibold text-foreground">Copiar link</span>
            </button>

            <button
              onClick={onDownload}
              disabled={isPreparing || isExpired || !shareUrl}
              className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 transition-all hover:bg-accent hover:border-brand/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="rounded-full bg-secondary p-3 transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                <Download className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-foreground">Baixar PDF</span>
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2.5">
            <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <p className="text-xs font-semibold text-amber-700">
              Link de download válido por 15 minutos.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
