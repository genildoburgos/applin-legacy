'use client';

import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { FileUp, ChevronRight, FileText, Loader2, Layout, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MIN_JOB_DESCRIPTION_LENGTH,
} from '@/lib/jobDescription';
import { TemplatePickerModal } from './TemplatePickerModal';
import { LanguagePickerModal, getLanguageLabel } from './LanguagePickerModal';
import { demoPreviewData } from '@/components/landing/demoPreviewData';

interface GuidedHeroFormProps {
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  targetLanguage: 'pt' | 'en' | 'es';
  selectedTemplate: string;
  isSubmitting: boolean;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onTargetLanguageChange: (value: 'pt' | 'en' | 'es') => void;
  onTemplateChange: (value: string) => void;
  onSourceModeChange?: (mode: 'file' | 'rawText') => void;
  onFileChange: (file: File | null) => void;
  onSubmit: () => void;
  isFlat?: boolean;
  widthVariant?: 'default' | 'wide';
  profileMode?: boolean;
  submitDisabled?: boolean;
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  targetLanguage,
  selectedTemplate,
  isSubmitting,
  onJobDescriptionChange,
  onRawTextChange,
  onTargetLanguageChange,
  onTemplateChange,
  onSourceModeChange,
  onFileChange,
  onSubmit,
  isFlat = false,
  widthVariant = 'default',
  profileMode = false,
  submitDisabled = false,
}: GuidedHeroFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);
  const hasTrackedExceededLimitRef = useRef(false);

  const jobLength = jobDescription.trim().length;
  const isJobShort = jobLength > 0 && jobLength < MIN_JOB_DESCRIPTION_LENGTH;
  const isStep1Complete = jobLength >= MIN_JOB_DESCRIPTION_LENGTH;

  const rawTextLength = rawText.trim().length;
  const isRawTextShort = false;
  const isStep2Complete = profileMode
    ? true
    : sourceMode === 'rawText'
      ? rawTextLength > 0
      : !!fileName;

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
      <div className="space-y-8">
        {/* Step 1: Job Context */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Contexto da vaga
              </label>
              <button
                type="button"
                onClick={() => handleJobDescriptionChange(demoPreviewData.jobDescription)}
                className="text-[11px] font-medium text-brand hover:underline cursor-pointer"
              >
                (Usar vaga de exemplo)
              </button>
            </div>
            <span className="text-[11px] tabular-nums text-muted-foreground/60">
              {jobLength}/{MAX_JOB_DESCRIPTION_LENGTH}
            </span>
          </div>

          <Textarea
            id="formulario-geracao"
            value={jobDescription}
            maxLength={MAX_JOB_DESCRIPTION_LENGTH}
            onPaste={(e) => handleJobDescriptionPaste(e.clipboardData.getData('text'))}
            onChange={(e) => handleJobDescriptionChange(e.target.value)}
            placeholder="Cole aqui os detalhes da vaga (ex: Requisitos, Atribuições, Tecnologias desejadas)..."
            className={cn(
              "h-36 min-h-36 max-h-80 w-full resize-none border-border bg-white/[0.03] p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/50 focus:border-brand/40 focus:bg-white/[0.05]",
              isJobShort && "border-red-500/50"
            )}
          />
          <p className="text-[11px] text-muted-foreground/60 leading-relaxed">
            Dica: Quanto mais completa a descrição da vaga (incluindo competências e responsabilidades), melhor a IA irá identificar as palavras-chave necessárias.
          </p>
          {isJobShort && (
            <p className="text-[11px] text-red-400">
              Mínimo de {MIN_JOB_DESCRIPTION_LENGTH} caracteres para uma boa otimização.
            </p>
          )}
        </div>

        {!profileMode ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Seu currículo base
              </label>
              <div className="flex gap-1 rounded-md border border-border p-0.5">
                {(['file', 'rawText'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onSourceModeChange?.(mode)}
                    className={cn(
                      "rounded px-3 py-1 text-[11px] font-semibold uppercase tracking-wide transition-all",
                      (sourceMode === mode || (!sourceMode && mode === 'file'))
                        ? "bg-brand/10 text-brand"
                        : "text-muted-foreground hover:text-foreground"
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
                      "h-48 min-h-48 max-h-80 w-full resize-none border-border bg-white/[0.03] p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/50 focus:border-brand/40 focus:bg-white/[0.05]",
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
                    "flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-white/[0.03] transition-all hover:border-muted-foreground/40 hover:bg-white/[0.05]",
                    isDragging && "border-brand bg-brand/5",
                    fileName && "border-emerald-500/30 bg-emerald-500/[0.03]"
                  )}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileInput} className="hidden" />
                  <div className="flex flex-col items-center gap-2.5 p-6 text-center">
                    {fileName ? (
                      <>
                        <FileText className="text-brand" size={22} />
                        <span className="max-w-[260px] truncate text-sm font-medium text-foreground">{fileName}</span>
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400">Pronto</span>
                      </>
                    ) : (
                      <>
                        <FileUp className="text-muted-foreground/50" size={22} />
                        <div className="space-y-0.5">
                          <p className="text-sm text-muted-foreground">Arraste ou clique para adicionar</p>
                          <p className="text-[11px] text-muted-foreground/60">PDF ou DOCX (Até 5MB)</p>
                        </div>
                      </>
                    )}
                  </div>
                </motion.label>
              )}
            </AnimatePresence>
          </div>
        ) : null}

        {/* Step 3 & 4: Language + Template (two columns) */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Language */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Idioma final
            </label>
            <button
              type="button"
              onClick={() => setLanguagePickerOpen(true)}
              className={cn(
                "flex h-10 w-full items-center gap-3 rounded-md border px-3 text-left transition-all hover:border-brand/40 hover:bg-brand/5",
                "border-border bg-white/[0.02]"
              )}
            >
              <Globe className="h-4 w-4 shrink-0 text-brand/80" />
              <span className="flex-1 truncate text-sm font-medium text-foreground">
                {getLanguageLabel(targetLanguage)}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
            </button>
          </div>

          {/* Template */}
          <div className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Modelo do currículo
            </label>
            <button
              type="button"
              onClick={() => setTemplatePickerOpen(true)}
              className={cn(
                "flex h-10 w-full items-center gap-3 rounded-md border px-3 text-left transition-all hover:border-brand/40 hover:bg-brand/5",
                "border-border bg-white/[0.02]"
              )}
            >
              <Layout className="h-4 w-4 shrink-0 text-brand/80" />
              <span className="flex-1 truncate text-sm font-medium capitalize text-foreground">{selectedTemplate}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
            </button>
          </div>
        </div>

        <TemplatePickerModal
          open={templatePickerOpen}
          onOpenChange={setTemplatePickerOpen}
          selectedTemplate={selectedTemplate}
          onSelect={onTemplateChange}
        />

        <LanguagePickerModal
          open={languagePickerOpen}
          onOpenChange={setLanguagePickerOpen}
          selectedLanguage={targetLanguage}
          onSelect={onTargetLanguageChange}
        />

        <div className="pt-4">
          <Button
            onClick={onSubmit}
            disabled={!canSubmit || isSubmitting || submitDisabled}
            className="h-12 w-full rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all disabled:opacity-50"
            variant="brand"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Processando</span>
              </div>
            ) : (
              <span>Desbloquear Minha Análise Grátis</span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
