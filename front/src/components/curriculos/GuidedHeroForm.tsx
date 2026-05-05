'use client';

import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Target, FileUp, Sparkles, ChevronRight, FileText, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MIN_JOB_DESCRIPTION_LENGTH,
} from '@/lib/jobDescription';

interface GuidedHeroFormProps {
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  targetLanguage: 'pt' | 'en' | 'es';
  isPaidUser: boolean | null;
  isSubmitting: boolean;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onTargetLanguageChange: (value: 'pt' | 'en' | 'es') => void;
  onSourceModeChange?: (mode: 'file' | 'rawText') => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  isFlat?: boolean;
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  targetLanguage,
  isPaidUser,
  isSubmitting,
  onJobDescriptionChange,
  onRawTextChange,
  onTargetLanguageChange,
  onSourceModeChange,
  onFileChange,
  onSubmit,
  isFlat = false,
}: GuidedHeroFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [jobMode] = useState<'link' | 'text'>('text');
  const hasTrackedExceededLimitRef = useRef(false);

  const jobLength = jobDescription.trim().length;
  const isJobShort = jobLength > 0 && jobLength < MIN_JOB_DESCRIPTION_LENGTH;
  const isStep1Complete = jobLength >= MIN_JOB_DESCRIPTION_LENGTH;

  const rawTextLength = rawText.trim().length;
  const isRawTextShort = sourceMode === 'rawText' && rawTextLength > 0 && rawTextLength < 50;
  const isStep2Complete = sourceMode === 'rawText' ? rawTextLength >= 50 : !!fileName;

  const canSubmit = isStep1Complete && isStep2Complete;

  let buttonDisabledReason = '';
  if (!isStep1Complete) buttonDisabledReason = `Falta a descrição da vaga (mín. ${MIN_JOB_DESCRIPTION_LENGTH} caracteres).`;
  else if (!isStep2Complete) buttonDisabledReason = 'Falta enviar o currículo base (arquivo ou texto).';

  const handleJobDescriptionChange = (value: string) => {
    if (value.length > MAX_JOB_DESCRIPTION_LENGTH && !hasTrackedExceededLimitRef.current) {
      trackEvent('job_description_excedeu_limite', {
        attemptedLength: value.length,
        limit: MAX_JOB_DESCRIPTION_LENGTH,
      });
      hasTrackedExceededLimitRef.current = true;
    }

    if (value.length <= MAX_JOB_DESCRIPTION_LENGTH && hasTrackedExceededLimitRef.current) {
      hasTrackedExceededLimitRef.current = false;
    }

    const limitedValue = value.slice(0, MAX_JOB_DESCRIPTION_LENGTH);
    onJobDescriptionChange(limitedValue);
  };

  const handleJobDescriptionPaste = (value: string) => {
    trackEvent('job_description_colada', {
      pastedLength: value.length,
    });
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    onFileChange(file);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    onFileChange(file);
  };

  const containerClasses = isFlat
    ? "w-full"
    : "mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-brand/5";

  return (
    <div className={containerClasses}>
      <div className={isFlat ? "" : "p-6 md:p-8"}>
        <div className="space-y-7">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                <Target size={14} className={isStep1Complete ? 'text-emerald-500' : 'text-brand'} />
                1. Cole a descrição da vaga
              </label>
            </div>

            <AnimatePresence mode="wait">
              {jobMode === 'link' ? (
                <motion.div key="link" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                  <Input
                    id="formulario-geracao"
                    value={jobDescription}
                    maxLength={MAX_JOB_DESCRIPTION_LENGTH}
                    onPaste={(e) => handleJobDescriptionPaste(e.clipboardData.getData('text'))}
                    onChange={(e) => handleJobDescriptionChange(e.target.value)}
                    placeholder="Cole o link da vaga"
                    className={`scroll-mt-32 h-12 border-border bg-background transition-all focus:ring-brand/10 target:ring-2 target:ring-brand ${
                      isJobShort ? 'border-red-500 focus:border-red-500' : 'target:border-brand'
                    }`}
                  />
                </motion.div>
              ) : (
                <motion.div key="text" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                  <Textarea
                    id="formulario-geracao"
                    value={jobDescription}
                    maxLength={MAX_JOB_DESCRIPTION_LENGTH}
                    onPaste={(e) => handleJobDescriptionPaste(e.clipboardData.getData('text'))}
                    onChange={(e) => handleJobDescriptionChange(e.target.value)}
                    placeholder="Cole a descrição da vaga (recomendado copiar tudo)"
                    className={`scroll-mt-32 h-44 max-h-72 overflow-y-auto [field-sizing:fixed] resize-none border-border bg-background transition-all focus:ring-brand/10 target:ring-2 target:ring-brand ${
                      isJobShort ? 'border-red-500 ring-red-500/20 focus:border-red-500' : 'target:border-brand'
                    }`}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="mt-1 flex items-start justify-between text-[10px] font-medium">
              <span className={isJobShort ? 'flex items-center gap-1 text-red-500' : 'text-transparent'}>
                {isJobShort && (
                  <>
                    <AlertCircle size={10} /> Descrição muito curta
                  </>
                )}
              </span>
              <span className={jobLength >= MIN_JOB_DESCRIPTION_LENGTH ? 'text-emerald-500' : 'text-muted-foreground'}>
                {jobLength}/{MAX_JOB_DESCRIPTION_LENGTH} caracteres {jobLength < MIN_JOB_DESCRIPTION_LENGTH && `(min. ${MIN_JOB_DESCRIPTION_LENGTH})`}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                <FileUp size={14} className={isStep2Complete ? 'text-emerald-500' : 'text-brand'} />
                2. Envie seu currículo
              </label>

              <div className="flex gap-4 text-[10px] font-bold uppercase tracking-tight">
                <button
                  type="button"
                  onClick={() => onSourceModeChange?.('file')}
                  className={
                    sourceMode === 'file' || !sourceMode
                      ? 'text-brand underline underline-offset-4'
                      : 'text-muted-foreground'
                  }
                >
                  Arquivo
                </button>
                <button
                  type="button"
                  onClick={() => onSourceModeChange?.('rawText')}
                  className={sourceMode === 'rawText' ? 'text-brand underline underline-offset-4' : 'text-muted-foreground'}
                >
                  Texto
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {sourceMode === 'rawText' ? (
                <motion.div key="cv-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Textarea
                    value={rawText}
                    onChange={(e) => onRawTextChange(e.target.value)}
                    placeholder="Cole o texto do seu currículo atual"
                    className={`h-44 max-h-72 overflow-y-auto [field-sizing:fixed] resize-none border-border bg-background transition-all focus:ring-brand/10 ${
                      isRawTextShort ? 'border-red-500 ring-red-500/20 focus:border-red-500' : ''
                    }`}
                  />
                  <div className="mt-1 flex items-start justify-between text-[10px] font-medium">
                    <span className={isRawTextShort ? 'flex items-center gap-1 text-red-500' : 'text-transparent'}>
                      {isRawTextShort && (
                        <>
                          <AlertCircle size={10} /> Texto muito curto
                        </>
                      )}
                    </span>
                    <span className={rawTextLength >= 50 ? 'text-emerald-500' : 'text-muted-foreground'}>
                      {rawTextLength} caracteres {rawTextLength < 50 && '(min. 50)'}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.label
                  key="cv-file"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`flex min-h-[110px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all ${
                    isDragging ? 'border-brand bg-brand/5' : 'border-border bg-muted/20 hover:border-brand/40'
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileInput} className="hidden" />
                  <div className="p-4 text-center">
                    {fileName ? (
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="text-brand" size={24} />
                        <p className="max-w-[220px] truncate text-sm font-bold text-foreground">{fileName}</p>
                        <p className="text-[10px] font-bold uppercase text-emerald-500">Arquivo pronto</p>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-foreground">Arraste ou clique para adicionar</p>
                        <p className="mt-1 text-[10px] font-bold uppercase text-muted-foreground">PDF ou DOCX</p>
                      </>
                    )}
                  </div>
                </motion.label>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
              <Sparkles size={14} className="text-brand" />
              3. Idioma do currículo final
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onTargetLanguageChange('pt')}
                className={`h-10 rounded-lg border text-xs font-bold uppercase tracking-wider transition ${
                  targetLanguage === 'pt'
                    ? 'border-brand bg-brand/10 text-brand'
                    : 'border-border bg-background text-foreground hover:border-brand/40'
                }`}
              >
                Português
              </button>
              <button
                type="button"
                disabled={isPaidUser === false}
                title={isPaidUser === false ? 'Disponível para usuários pagantes.' : undefined}
                onClick={() => onTargetLanguageChange('en')}
                className={`h-10 rounded-lg border text-xs font-bold uppercase tracking-wider transition ${
                  targetLanguage === 'en'
                    ? 'border-brand bg-brand/10 text-brand'
                    : 'border-border bg-background text-foreground hover:border-brand/40'
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                English
              </button>
              <button
                type="button"
                disabled={isPaidUser === false}
                title={isPaidUser === false ? 'Disponível para usuários pagantes.' : undefined}
                onClick={() => onTargetLanguageChange('es')}
                className={`h-10 rounded-lg border text-xs font-bold uppercase tracking-wider transition ${
                  targetLanguage === 'es'
                    ? 'border-brand bg-brand/10 text-brand'
                    : 'border-border bg-background text-foreground hover:border-brand/40'
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                Español
              </button>
            </div>
            {isPaidUser === false ? (
              <p className="text-[11px] font-medium text-muted-foreground">
                EN e ES são recursos premium. Desbloqueie ao comprar créditos.
              </p>
            ) : null}
          </div>

          <div className="pt-2">
            <Button
              onClick={onSubmit}
              disabled={!canSubmit || isSubmitting}
              className="h-14 w-full rounded-xl border border-brand/40 px-4 text-[11px] font-black leading-tight tracking-wide whitespace-normal text-center shadow-xl transition-all sm:h-16 sm:text-sm sm:tracking-widest disabled:cursor-not-allowed disabled:opacity-100 disabled:bg-brand/35 disabled:text-foreground"
              variant="brand"
            >
              {isSubmitting ? (
                <div className="flex w-full items-center justify-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  <span>Processando...</span>
                </div>
              ) : (
                <div className="flex w-full items-center justify-center gap-1.5 sm:gap-2">
                  <span className="break-words text-center">Adaptar meu currículo para essa vaga</span>
                  <ChevronRight size={18} className="shrink-0" />
                </div>
              )}
            </Button>

            {!canSubmit && !isSubmitting && (
              <div className="mt-3 flex items-center justify-center px-2 text-center text-[11px] font-medium text-red-500/80">
                <AlertCircle size={12} className="mr-1 shrink-0" />
                <span className="break-words">{buttonDisabledReason}</span>
              </div>
            )}

            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
              <Sparkles size={12} className="text-brand" />
              <span>Você verá uma prévia antes de exportar</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


