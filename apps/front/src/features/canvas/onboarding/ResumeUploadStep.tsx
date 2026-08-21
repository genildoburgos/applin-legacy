'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, FileText, UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import PdfPagePreview from '@/components/canvas/PdfPagePreview';

interface ResumeUploadStepProps {
  file: File | null;
  error: string | null;
  onFileChange: (file: File | null) => void;
}

export function ResumeUploadStep({ file, error, onFileChange }: ResumeUploadStepProps) {
  const [collapsedFile, setCollapsedFile] = useState<File | null>(null);
  const [pdfPreviewErrorFile, setPdfPreviewErrorFile] = useState<File | null>(null);
  const previewUrl = useMemo(() => file?.type.startsWith('image/') ? URL.createObjectURL(file) : null, [file]);
  const previewOpen = Boolean(file && collapsedFile !== file);
  const pdfPreviewError = Boolean(file && pdfPreviewErrorFile === file);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return <div className="space-y-5 animate-in fade-in duration-300">
    <label htmlFor="resume-file" className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-brand/40 bg-brand/[0.03] p-6 text-center transition hover:border-brand hover:bg-brand/5 focus-within:ring-2 focus-within:ring-brand/40">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand"><UploadCloud className="h-7 w-7" aria-hidden="true" /></span>
      <span className="text-sm font-bold text-foreground">{file?.name ?? 'Envie seu currículo'}</span>
      <span className="text-xs text-muted-foreground">{file ? 'Clique para trocar o arquivo' : 'Clique para selecionar'} · .pdf · .doc · .docx · .jpg · .png</span>
      <input id="resume-file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="sr-only" onChange={(event) => { onFileChange(event.target.files?.[0] ?? null); event.currentTarget.value = ''; }} />
    </label>

    {file && <section className="overflow-hidden rounded-2xl border border-border/70 bg-background" aria-labelledby="submitted-resume-title">
      <button type="button" className="flex min-h-[62px] w-full items-center justify-between gap-3 p-3 text-left transition hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60" aria-expanded={previewOpen} aria-controls="submitted-resume-preview" onClick={() => setCollapsedFile(previewOpen ? file : null)}>
        <span className="flex min-w-0 items-center gap-3"><FileText className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" /><span className="min-w-0"><span id="submitted-resume-title" className="block text-sm font-bold">Currículo submetido</span><span className="block truncate text-xs text-muted-foreground">{file.name}</span></span></span>
        <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted-foreground transition-transform', previewOpen && 'rotate-180')} aria-hidden="true" />
      </button>

      {previewOpen && <div id="submitted-resume-preview" className="border-t border-border/60 bg-muted/20 p-3">
        <div className="flex min-h-[220px] items-start justify-center overflow-hidden rounded-xl bg-zinc-200/70 p-2 dark:bg-zinc-800/70">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt={`Prévia de ${file.name}`} className="max-h-[360px] w-auto max-w-full rounded-sm bg-white object-contain shadow-sm" />
          ) : file.type === 'application/pdf' && !pdfPreviewError ? <PdfPagePreview file={file} onError={() => setPdfPreviewErrorFile(file)} /> : <div className="flex min-h-[210px] flex-col items-center justify-center gap-2 px-5 text-center text-xs text-muted-foreground"><FileText className="h-10 w-10 text-brand/70" aria-hidden="true" /><span>Prévia visual não disponível para este arquivo.</span><span>O documento foi enviado e está pronto para continuar.</span></div>}
        </div>
        <p className="pt-2 text-center text-[11px] text-muted-foreground">Leia a prévia para conferir se o arquivo correto foi enviado.</p>
      </div>}
    </section>}

    {error && <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-center text-sm font-semibold text-destructive">{error}</p>}
    <p className="text-xs leading-relaxed text-muted-foreground text-center">Seu currículo é usado para preparar sua análise e seus materiais.</p>
  </div>;
}
