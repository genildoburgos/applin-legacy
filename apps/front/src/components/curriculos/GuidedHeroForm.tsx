'use client';

import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Target, FileUp, Sparkles, ChevronRight, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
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
  isSubmitting: boolean;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onTargetLanguageChange: (value: 'pt' | 'en' | 'es') => void;
  onSourceModeChange?: (mode: 'file' | 'rawText') => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  isFlat?: boolean;
  widthVariant?: 'default' | 'wide';
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  targetLanguage,
  isSubmitting,
  onJobDescriptionChange,
  onRawTextChange,
  onTargetLanguageChange,
  onSourceModeChange,
  onFileChange,
  onSubmit,
  isFlat = false,
  widthVariant = 'default',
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

  const maxWidthClass = widthVariant === 'wide' ? 'max-w-[980px]' : 'max-w-[600px]';
  const containerClasses = isFlat
    ? 'w-full'
    : cn(
        'mx-auto w-full rounded-2xl border border-border bg-surface/40 p-6 shadow-2xl backdrop-blur-sm md:p-10',
        maxWidthClass
      );

  return (
    <div className={containerClasses}>
      <div className="space-y-10">
        {/* Step 1: Job Context */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80">
              Contexto da vaga
            </label>
            <span className="text-[10px] font-medium text-muted-foreground/50">
              {jobLength}/{MAX_JOB_DESCRIPTION_LENGTH}
            </span>
          </div>

          <Textarea
            id="formulario-geracao"
            value={jobDescription}
            maxLength={MAX_JOB_DESCRIPTION_LENGTH}
            onPaste={(e) => handleJobDescriptionPaste(e.clipboardData.getData('text'))}
            onChange={(e) => handleJobDescriptionChange(e.target.value)}
            placeholder="Cole a descrição da vaga..."
            className={cn(
              "h-48 min-h-48 max-h-80 w-full resize-none border-border bg-white/[0.02] p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/30 focus:border-brand/40 focus:bg-white/[0.04]",
              isJobShort && "border-red-500/50"
            )}
          />
        </div>

        {/* Step 2: Source Content */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80">
              Seu currículo base
            </label>
            <div className="flex gap-4">
              {(['file', 'rawText'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onSourceModeChange?.(mode)}
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-widest transition-colors",
                    (sourceMode === mode || (!sourceMode && mode === 'file'))
                      ? "text-brand border-b border-brand"
                      : "text-muted-foreground/40 hover:text-muted-foreground"
                  )}
                >
                  {mode === 'file' ? 'Arquivo' : 'Texto'}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {sourceMode === 'rawText' ? (
              <motion.div key="cv-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Textarea
                  value={rawText}
                  onChange={(e) => onRawTextChange(e.target.value)}
                  placeholder="Cole o texto do seu currículo atual..."
                  className={cn(
                    "h-48 min-h-48 max-h-80 w-full resize-none border-border bg-white/[0.02] p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/30 focus:border-brand/40 focus:bg-white/[0.04]",
                    isRawTextShort && "border-red-500/50"
                  )}
                />
              </motion.div>
            ) : (
              <motion.label
                key="cv-file"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-white/[0.02] transition-all hover:bg-white/[0.04]",
                  isDragging && "border-brand bg-brand/5",
                  fileName && "border-emerald-500/30 bg-emerald-500/[0.02]"
                )}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileInput} className="hidden" />
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                  {fileName ? (
                    <>
                      <FileText className="text-brand opacity-80" size={24} />
                      <span className="max-w-[240px] truncate text-sm font-medium text-foreground">{fileName}</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">Pronto</span>
                    </>
                  ) : (
                    <>
                      <FileUp className="text-muted-foreground/30" size={24} />
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground">Arraste ou clique para adicionar</p>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">PDF ou DOCX</p>
                      </div>
                    </>
                  )}
                </div>
              </motion.label>
            )}
          </AnimatePresence>
        </div>

        {/* Step 3: Target Settings */}
        <div className="space-y-4">
          <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/80">
            Idioma final
          </label>
          <div className="flex gap-2">
            {(['pt', 'en', 'es'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onTargetLanguageChange(lang)}
                className={cn(
                  "flex-1 h-10 rounded-md border text-[10px] font-bold uppercase tracking-widest transition-all",
                  targetLanguage === lang
                    ? "border-brand bg-brand/10 text-brand shadow-lg shadow-brand/5"
                    : "border-border bg-transparent text-muted-foreground/60 hover:border-muted-foreground/30 hover:text-muted-foreground"
                )}
              >
                {lang === 'pt' ? 'Português' : lang === 'en' ? 'English' : 'Español'}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-6">
          <Button
            onClick={onSubmit}
            disabled={!canSubmit || isSubmitting}
            className="h-14 w-full rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all disabled:opacity-50"
            variant="brand"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processando</span>
              </div>
            ) : (
              <span>Gerar currículo otimizado</span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}



