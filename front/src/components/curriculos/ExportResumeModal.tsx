'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, Copy, Download, Loader2, Check, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import ResumePreviewCanvas from './ResumePreviewCanvas';

interface ExportResumeModalProps {
  open: boolean;
  onClose: () => void;
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  exportUrl: string | null;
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
  selectedTemplate,
  exportUrl,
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
    if (!open) {
      return;
    }
    const interval = setInterval(() => setNow(Date.now()), 10000);

    return () => clearInterval(interval);
  }, [open]);

  const isExpired = expiresAt ? new Date(expiresAt).getTime() <= now : false;

  const handleCopy = () => {
    onCopyLink();
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={(value) => !value && onClose()}>
      <DialogContent className="max-w-[90vw] overflow-hidden rounded-3xl border-none bg-zinc-950/95 p-0 shadow-2xl backdrop-blur-xl sm:max-w-[600px]">
        <div className="flex items-center justify-between p-6 pb-2">
          <h2 className="max-w-[80%] text-xl font-bold leading-tight tracking-tight text-white md:text-2xl">
            Curriculo inteligente com IA para vaga
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
            aria-label="Fechar modal de exportacao"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="flex flex-col items-center gap-8 px-6 py-4">
          <div className="group relative aspect-[1/1.2] max-h-[400px] w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-inner">
            {isPreparing ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-zinc-900/50 backdrop-blur-sm">
                <Loader2 className="h-8 w-8 animate-spin text-brand" />
                <p className="text-sm font-medium text-zinc-300">Preparando seu curriculo...</p>
              </div>
            ) : isExpired ? (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-zinc-900/80 p-6 text-center backdrop-blur-sm">
                <div className="rounded-full border border-amber-500/20 bg-amber-500/10 p-3">
                  <RefreshCw className="h-6 w-6 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-semibold text-white">O link expirou</p>
                  <p className="text-sm text-zinc-400">
                    Para garantir a seguranca dos seus dados, os links de download expiram em 15 minutos.
                  </p>
                </div>
                <Button
                  onClick={onRegenerate}
                  className="bg-brand text-brand-foreground hover:opacity-90"
                  aria-label="Regenerar link de download"
                >
                  Gerar novo link
                </Button>
              </div>
            ) : null}

            <div
              className={cn(
                'h-full w-full transition-all duration-500',
                isPreparing || isExpired ? 'scale-95 opacity-50 blur-sm' : 'scale-[1.02] group-hover:scale-100',
              )}
            >
              <div className="h-[200%] w-[200%] origin-top-left scale-[0.5]">
                <ResumePreviewCanvas
                  resumeId={resumeId}
                  resumeData={previewData}
                  selectedTemplate={selectedTemplate}
                  onEdit={() => {}}
                />
              </div>
            </div>
          </div>

          <div className="mb-4 grid w-full max-w-[400px] grid-cols-2 gap-4">
            <button
              onClick={handleCopy}
              disabled={isPreparing || isExpired || !exportUrl || isCopying}
              className="group flex flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/5 p-4 transition-all hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Copiar link de download"
            >
              <div className="rounded-full bg-zinc-800 p-4 transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                {isCopying ? (
                  <Loader2 className="h-6 w-6 animate-spin text-white group-hover:text-brand-foreground" />
                ) : isCopied ? (
                  <Check className="h-6 w-6" />
                ) : (
                  <Copy className="h-6 w-6 text-white group-hover:text-brand-foreground" />
                )}
              </div>
              <span className="text-sm font-semibold text-zinc-300 group-hover:text-white">Copiar link</span>
            </button>

            <button
              onClick={onDownload}
              disabled={isPreparing || isExpired || !exportUrl}
              className="group flex flex-col items-center gap-3 rounded-3xl border border-white/10 bg-white/5 p-4 transition-all hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Baixar PDF"
            >
              <div className="rounded-full bg-zinc-800 p-4 transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                <Download className="h-6 w-6 text-white group-hover:text-brand-foreground" />
              </div>
              <span className="text-sm font-semibold text-zinc-300 group-hover:text-white">Baixar PDF</span>
            </button>
          </div>

          <p className="max-w-[300px] text-center text-xs leading-relaxed text-zinc-500">
            O link de download e valido por 15 minutos por questoes de seguranca.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
