'use client';

import { ChangeEvent, DragEvent, useRef, useState, useEffect, useMemo } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { FileUp, FileText, ImagePlus, Loader2, Check, Briefcase, Scale, BarChart2, Paintbrush, Code2, Stethoscope, Building2, Brain, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MIN_JOB_DESCRIPTION_LENGTH,
} from '@/lib/jobDescription';
import { useTranslation } from 'react-i18next';
import OcrUploadArea, { OcrUploadAreaRef } from '@/components/canvas/OcrUploadArea';
import { toast } from '@/store/toastStore';
import { MOCK_JOBS, type SupportedLang } from '@/lib/mockJobs';
import { TEMPLATE_REGISTRY } from '@/lib/template-registry';
import type { CanvasStep, LegacyCanvasStep } from '@/features/canvas/domain';

function getJobIcon(jobId: string) {
  const id = jobId.toLowerCase();
  if (id.includes('administrador') || id.includes('assistente')) {
    return Briefcase;
  }
  if (id.includes('advogado')) {
    return Scale;
  }
  if (id.includes('dados') || id.includes('financeiro') || id.includes('contador')) {
    return BarChart2;
  }
  if (id.includes('designer') || id.includes('design')) {
    return Paintbrush;
  }
  if (id.includes('dev') || id.includes('desenvolvedor')) {
    return Code2;
  }
  if (id.includes('enfermeiro')) {
    return Stethoscope;
  }
  if (id.includes('arquiteto') || id.includes('engenheiro')) {
    return Building2;
  }
  return Briefcase;
}

interface GuidedHeroFormProps {
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
  isFlat?: boolean;
  widthVariant?: 'default' | 'wide';
  profileMode?: boolean;
  emailNode?: React.ReactNode;
  jobMode?: 'text' | 'ocr' | 'example';
  onJobModeChange?: (mode: 'text' | 'ocr' | 'example') => void;
  onSourceModeChange?: (mode: 'file' | 'rawText' | null) => void;
  selectedTemplate?: string;
  onTemplateChange?: (templateId: string) => void;
  selectedLanguage?: 'pt' | 'en' | 'es';
  onLanguageChange?: (lang: 'pt' | 'en' | 'es') => void;
  generationMode?: 'fast' | 'deep';
  onGenerationModeChange?: (mode: 'fast' | 'deep') => void;
  visibleStep?: CanvasStep | LegacyCanvasStep;
  showJobLengthValidation?: boolean;
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  onJobDescriptionChange,
  onRawTextChange,
  onFileChange,
  isFlat = false,
  widthVariant = 'default',
  emailNode,
  jobMode = 'text',
  onJobModeChange,
  onSourceModeChange,
  selectedTemplate = 'harvard',
  onTemplateChange,
  selectedLanguage = 'pt',
  onLanguageChange,
  generationMode = 'deep',
  onGenerationModeChange,
  visibleStep,
  showJobLengthValidation = false,
}: GuidedHeroFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const hasTrackedExceededLimitRef = useRef(false);
  const ocrUploadAreaRef = useRef<OcrUploadAreaRef>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { t, i18n } = useTranslation();

  const langCode = (i18n.language?.substring(0, 2) || 'pt') as SupportedLang;
  const currentLang: SupportedLang = ['pt', 'en', 'es'].includes(langCode) ? langCode : 'pt';

  const activeMockJob = useMemo(() => {
    if (!jobDescription) return null;
    return MOCK_JOBS.find(
      (job) =>
        job.description.pt === jobDescription ||
        job.description.en === jobDescription ||
        job.description.es === jobDescription
    );
  }, [jobDescription]);

  const handleOcrPreCheck = () => {
    if (jobDescription.trim().length > 0) {
      return window.confirm(t('form.ocrConfirmOverwrite'));
    }
    return true;
  };

  const handleTextExtracted = (text: string) => {
    if (text.trim().length < 20) {
      toast.error(t('form.ocrTooShort'));
    } else {
      toast.success(t('form.ocrSuccess'));
    }

    onJobDescriptionChange(text);
    onJobModeChange?.('ocr');

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(0, 0);
      }
    }, 50);
  };

  useEffect(() => {
    const handleGlobalPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();

            if (isOcrLoading) return;

            if (jobDescription.trim().length > 0) {
               const proceed = window.confirm(t('form.ocrConfirmOverwrite'));
              if (!proceed) return;
            }

            // Wait a tick for OcrUploadArea to mount, then process
            setTimeout(() => {
              if (ocrUploadAreaRef.current) {
                void ocrUploadAreaRef.current.processFile(file);
              }
            }, 50);
          }
          break;
        }
      }
    };

    window.addEventListener('paste', handleGlobalPaste);
    return () => {
      window.removeEventListener('paste', handleGlobalPaste);
    };
  }, [jobDescription, isOcrLoading, t]);

  const jobLength = jobDescription.trim().length;
  const isJobShort = showJobLengthValidation && jobLength < MIN_JOB_DESCRIPTION_LENGTH;
  const remainingJobChars = Math.max(MIN_JOB_DESCRIPTION_LENGTH - jobLength, 0);
  const showJobCounter = jobLength >= MAX_JOB_DESCRIPTION_LENGTH - 500;
  const isRawTextShort = false;

  const isResumeStep = visibleStep === 'resume' || visibleStep === 'resume_method' || visibleStep === 'resume_input';
  const isJobStep = visibleStep === 'job' || visibleStep === 'job_method' || visibleStep === 'job_input';
  const isLegacyCanvasJobStep = visibleStep === 'job';
  const showResumeMethod = isResumeStep && visibleStep !== 'resume_input';
  const showResumeInput = visibleStep === 'resume_input' || (visibleStep === 'resume' && sourceMode !== null);
  const showJobMethod = isJobStep && visibleStep !== 'job_input';
  const showJobInput = visibleStep === 'job_input' || (visibleStep === 'job' && jobMode !== null);
  const showLanguage = visibleStep === 'language';
  const showTemplate = visibleStep === 'template';
  const showGenerationMode = visibleStep === 'generation_mode' || visibleStep === 'email_generation';
  const showEmailDelivery = visibleStep === 'email_generation';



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
        'mx-auto w-full rounded-3xl border-2 border-brand/80 bg-surface/80 p-6 shadow-[0_0_40px_-10px_rgba(var(--brand),0.2)] backdrop-blur-md md:p-10',
        maxWidthClass
      );
  return (
    <div className={containerClasses}>
      <div className="space-y-5">
        {/* Step 1: Resume Method Selection */}
        {showResumeMethod && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div 
                data-canvas-interaction
                onClick={() => {
                  onSourceModeChange?.('file');
                }}
                className={cn(
                  "flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all",
                  sourceMode === 'file' 
                    ? "border-brand bg-brand/5 shadow-md shadow-brand/5" 
                    : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                    <FileUp size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{t('form.methodFileTitle', 'Enviar arquivo PDF / Word')}</h3>
                    <p className="text-[11px] text-muted-foreground/80 mt-0.5">{t('form.methodFileDesc', 'Ideal para currículos existentes')}</p>
                  </div>
                </div>
                <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                  {sourceMode === 'file' && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
                </div>
              </div>

              <div 
                data-canvas-interaction
                onClick={() => {
                  onSourceModeChange?.('rawText');
                }}
                className={cn(
                  "flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all",
                  sourceMode === 'rawText' 
                    ? "border-brand bg-brand/5 shadow-md shadow-brand/5" 
                    : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{t('form.methodTextTitle', 'Colar texto do currículo')}</h3>
                    <p className="text-[11px] text-muted-foreground/80 mt-0.5">{t('form.methodTextDesc', 'Escrever ou colar as informações')}</p>
                  </div>
                </div>
                <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                  {sourceMode === 'rawText' && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Resume Input */}
        {showResumeInput && (
          <div className="space-y-3" id="secao-curriculo">
            <AnimatePresence mode="wait">
              {sourceMode === 'rawText' ? (
                <motion.div key="cv-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Textarea
                    value={rawText}
                    onChange={(e) => onRawTextChange(e.target.value)}
                    placeholder={t('form.pasteResume')}
                    className={cn(
                      "h-32 min-h-[8rem] max-h-80 w-full resize-none rounded-xl border border-border bg-background p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/60 focus:border-brand focus:ring-1 focus:ring-brand/30",
                      isRawTextShort && "border-red-500/50"
                    )}
                  />
                </motion.div>
              ) : (
                <div className="space-y-3">
                  <motion.label
                    key="cv-file"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      "flex min-h-[80px] py-3 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background transition-all hover:border-brand/50",
                      isDragging && "border-brand bg-brand/10",
                      fileName && "border-emerald-500/60 bg-emerald-500/10"
                    )}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                  >
                    <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,image/png,image/jpeg" onChange={handleFileInput} className="hidden" />
                    <div className="flex flex-col items-center gap-2 p-4 text-center">
                      {fileName ? (
                        <>
                          <FileText className="text-brand" size={22} />
                          <span className="max-w-[260px] truncate text-sm font-medium text-foreground">{fileName}</span>
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-400">{t('form.ready')}</span>
                        </>
                      ) : (
                        <>
                          <FileUp className="text-muted-foreground/50" size={22} />
                          <div className="space-y-0.5">
                            <p className="text-sm font-medium text-muted-foreground">{t('form.dragOrClick')}</p>
                            <p className="text-[11px] text-muted-foreground/60">{t('form.fileFormat')}</p>
                          </div>
                        </>
                      )}
                    </div>
                  </motion.label>
                  {fileName && (
                    <div className="text-center">
                      <p className="text-[11px] text-muted-foreground/80 font-medium" suppressHydrationWarning>
                        {t('form.fileFormat')}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Step 3: Job Method Selection */}
        {showJobMethod && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 gap-4">
              <div 
                data-canvas-interaction
                onClick={() => {
                  onJobModeChange?.('text');
                }}
                className={cn(
                  "flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all",
                  jobMode === 'text' 
                    ? "border-brand bg-brand/5 shadow-md shadow-brand/5" 
                    : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{t('form.jobMethodTextTitle', 'Colar descrição da vaga')}</h3>
                    <p className="text-[11px] text-muted-foreground/80 mt-0.5">{t('form.jobMethodTextDesc', 'Copiar e colar os requisitos da vaga')}</p>
                  </div>
                </div>
                <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                  {jobMode === 'text' && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
                </div>
              </div>

              <div 
                data-canvas-interaction
                onClick={() => {
                  onJobModeChange?.('ocr');
                }}
                className={cn(
                  "flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all",
                  jobMode === 'ocr' 
                    ? "border-brand bg-brand/5 shadow-md shadow-brand/5" 
                    : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                    <ImagePlus size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{t('form.jobMethodOcrTitle', 'Enviar print da vaga (OCR)')}</h3>
                    <p className="text-[11px] text-muted-foreground/80 mt-0.5">{t('form.jobMethodOcrDesc', 'Ler requisitos a partir de uma captura de tela')}</p>
                  </div>
                </div>
                <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                  {jobMode === 'ocr' && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
                </div>
              </div>

              <div 
                data-canvas-interaction
                onClick={() => {
                  onJobModeChange?.('example');
                }}
                className={cn(
                  "flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all",
                  jobMode === 'example' 
                    ? "border-brand bg-brand/5 shadow-md shadow-brand/5" 
                    : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
                    <Loader2 size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{t('form.jobMethodExampleTitle', 'Usar uma vaga de exemplo')}</h3>
                    <p className="text-[11px] text-muted-foreground/80 mt-0.5">{t('form.jobMethodExampleDesc', 'Testar o sistema com vagas prontas')}</p>
                  </div>
                </div>
                <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                  {jobMode === 'example' && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Job Input */}
        {showJobInput && (
          <div className="space-y-3" id="secao-vaga">
            <AnimatePresence mode="wait">
              {jobMode === 'example' ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3.5 p-1 w-full max-h-[30rem] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
                    {MOCK_JOBS.map((job) => {
                      const isSelected = job.description[currentLang] === jobDescription;
                      const JobIcon = getJobIcon(job.id);
                      return (
                        <div
                          key={job.id}
                          data-canvas-interaction
                          onClick={() => {
                            onJobDescriptionChange(job.description[currentLang]);
                          }}
                          className={cn(
                            "flex flex-col justify-between p-4 sm:p-5 rounded-3xl border aspect-square w-full cursor-pointer transition-all relative overflow-hidden select-none text-left shadow-sm hover:scale-[1.01] duration-200",
                            isSelected 
                              ? "border-brand bg-brand/5 dark:bg-brand/10 ring-1 ring-brand" 
                              : "border-border bg-surface/20 hover:border-brand/35"
                          )}
                        >
                          {/* Selection Indicator Circle (Top-Right like Aragon) */}
                          {isSelected ? (
                            <div className="absolute top-3.5 right-3.5 h-6 w-6 rounded-full bg-brand text-zinc-900 dark:text-zinc-950 flex items-center justify-center shadow-md animate-in zoom-in duration-150">
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            </div>
                          ) : (
                            <div className="absolute top-3.5 right-3.5 h-6 w-6 rounded-full border border-border/60 flex items-center justify-center bg-background/40" />
                          )}

                          {/* Category Icon (Muted/Selected colored icon) */}
                          <div className={cn(
                            "h-10 w-10 sm:h-11 sm:w-11 rounded-2xl flex items-center justify-center transition-colors shadow-sm",
                            isSelected ? "bg-brand/15 text-brand" : "bg-muted dark:bg-zinc-800 text-muted-foreground/90"
                          )}>
                            <JobIcon className="h-5 w-5 sm:h-5.5 sm:w-5.5 stroke-[1.8]" />
                          </div>

                          {/* Info Content (Aligned at bottom) */}
                          <div className="mt-4">
                            <h4 className={cn(
                              "font-bold text-xs sm:text-[13px] leading-snug break-words tracking-tight",
                              isSelected ? "text-foreground font-black" : "text-muted-foreground/90"
                            )}>
                              {job.title[currentLang]}
                            </h4>
                            <p className="text-[9px] sm:text-[10px] text-muted-foreground/60 mt-0.5 font-medium truncate">
                              {job.company}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : jobMode === 'ocr' && jobDescription.trim().length === 0 ? (
                <div className="space-y-3">
                  <div 
                    onClick={() => ocrUploadAreaRef.current?.openFileDialog()}
                    className={cn(
                      "flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background transition-all hover:border-brand/50",
                      isOcrLoading && "border-brand bg-brand/10"
                    )}
                  >
                    {isOcrLoading ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="animate-spin text-brand" size={24} />
                        <span className="text-xs font-semibold text-muted-foreground">{t('form.ocrLoading', 'Extraindo texto da imagem...')}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 p-4 text-center">
                        <ImagePlus className="text-muted-foreground/50" size={24} />
                        <p className="text-sm font-medium text-muted-foreground">{t('form.ocrClickToUpload', 'Clique para selecionar print da vaga')}</p>
                        <p className="text-[11px] text-muted-foreground/60">{t('form.ocrFileFormat', 'PNG, JPG, JPEG até 5 MB')}</p>
                      </div>
                    )}
                  </div>
                  <OcrUploadArea
                    ref={ocrUploadAreaRef}
                    onTextExtracted={handleTextExtracted}
                    targetLanguage={(i18n.language as 'pt' | 'en' | 'es') || 'pt'}
                    onLoadingChange={setIsOcrLoading}
                    onFilePreCheck={handleOcrPreCheck}
                    hiddenTriggerOnly
                  />
                </div>
              ) : (
                <motion.div
                  key="job-text"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-1"
                >
                  <div className="relative">
                    {showJobCounter && (
                      <div className="absolute bottom-2 right-3 z-10 rounded bg-background/85 px-1.5 py-0.5 backdrop-blur-sm">
                        <span className="text-[11px] tabular-nums text-muted-foreground/60">
                          {jobLength}/{MAX_JOB_DESCRIPTION_LENGTH}
                        </span>
                      </div>
                    )}

                    <Textarea
                      ref={textareaRef}
                      id="formulario-geracao"
                      value={jobDescription}
                      maxLength={MAX_JOB_DESCRIPTION_LENGTH}
                      onPaste={(e) => handleJobDescriptionPaste(e.clipboardData.getData('text'))}
                      onChange={(e) => {
                        handleJobDescriptionChange(e.target.value);
                      }}
                      placeholder={t('form.jobPlaceholder')}
                      className={cn(
                        "w-full resize-none rounded-xl border border-border bg-background p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/60 focus:border-brand focus:ring-1 focus:ring-brand/30 h-64 min-h-[16rem]",
                        isJobShort && "border-red-500/50"
                      )}
                    />
                  </div>

                  {isLegacyCanvasJobStep && (
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-9 gap-2 text-xs font-semibold"
                        onClick={() => ocrUploadAreaRef.current?.openFileDialog()}
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        {t('form.addJobPrint')}
                      </Button>
                      <OcrUploadArea
                        ref={ocrUploadAreaRef}
                        onTextExtracted={handleTextExtracted}
                        targetLanguage={(i18n.language as 'pt' | 'en' | 'es') || 'pt'}
                        onLoadingChange={setIsOcrLoading}
                        onFilePreCheck={handleOcrPreCheck}
                        hiddenTriggerOnly
                      />
                    </div>
                  )}

                  {activeMockJob && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium px-1 animate-in fade-in duration-200">
                      {t('form.exampleJobBadge', { title: activeMockJob.title[currentLang], company: activeMockJob.company })}
                    </p>
                  )}

                  {isJobShort && (
                    <p className="text-[11px] text-red-400">
                      {t('canvas.errorJobRemaining', { remaining: remainingJobChars })}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Step 5: Language Selection */}
        {showLanguage && (
          <div className="space-y-3 animate-in fade-in duration-300">
            {(['pt', 'en', 'es'] as const).map((lang) => {
              const isSelected = selectedLanguage === lang;
              const langName = lang === 'pt' ? 'Português' : lang === 'en' ? 'English' : 'Español';
              const langDesc = lang === 'pt' ? 'Currículo otimizado em português' : lang === 'en' ? 'Optimize resume in English' : 'Currículum optimizado en español';
              const langCode = lang.toUpperCase();
              return (
                <div
                  key={lang}
                  data-canvas-interaction
                  onClick={() => {
                    onLanguageChange?.(lang);
                  }}
                  className={cn(
                    "flex items-center justify-between p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all",
                    isSelected
                      ? "border-brand bg-brand/5 shadow-md shadow-brand/5"
                      : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm",
                      isSelected ? "bg-brand/15 text-brand" : "bg-brand/10 text-brand"
                    )}>
                      {langCode}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-foreground">{langName}</h3>
                      <p className="text-[11px] text-muted-foreground/80 mt-0.5">{langDesc}</p>
                    </div>
                  </div>
                  <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                    {isSelected && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Step 5.5: Template Selection (Showcase with large images in 2-column cards) */}
        {showTemplate && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="grid grid-cols-2 gap-4 w-full p-1 max-h-[34rem] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
              {TEMPLATE_REGISTRY.map((tpl) => {
                const isSelected = selectedTemplate === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    data-canvas-interaction
                    onClick={() => {
                      onTemplateChange?.(tpl.id);
                    }}
                    className={cn(
                      "flex flex-col rounded-3xl border overflow-hidden bg-card cursor-pointer transition-all relative group shadow-sm hover:scale-[1.01] duration-200 select-none text-left",
                      isSelected 
                        ? "border-brand bg-brand/5 dark:bg-brand/10 ring-1 ring-brand" 
                        : "border-border bg-surface/20 hover:border-brand/35"
                    )}
                  >
                    {/* Selection Indicator Circle */}
                    {isSelected ? (
                      <div className="absolute top-3.5 right-3.5 h-6 w-6 rounded-full bg-brand text-zinc-900 dark:text-zinc-950 flex items-center justify-center shadow-md z-10 animate-in zoom-in duration-150">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="absolute top-3.5 right-3.5 h-6 w-6 rounded-full border border-border/60 bg-background/40 flex items-center justify-center z-10" />
                    )}

                    {/* Image Preview */}
                    <div className="relative w-full aspect-[3/4] bg-muted/20 overflow-hidden border-b border-border/40">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={tpl.thumbnailPath} 
                        alt={tpl.displayName} 
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </div>

                    {/* Text Info */}
                    <div className="p-3">
                      <h4 className={cn(
                        "font-bold text-xs sm:text-sm leading-snug break-words tracking-tight",
                        isSelected ? "text-foreground font-black" : "text-muted-foreground/90"
                      )}>
                        {tpl.displayName}
                      </h4>
                      <p className="text-[9px] sm:text-[10px] text-muted-foreground/60 mt-0.5 font-medium leading-normal line-clamp-1">
                        {tpl.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 5.7: AI Generation Mode Selection */}
        {showGenerationMode && (
          <div className="space-y-3 animate-in fade-in duration-300">
            {/* Option 1: Deep (Recommended) */}
            <div
              data-canvas-interaction
              onClick={() => {
                onGenerationModeChange?.('deep');
              }}
              className={cn(
                "flex items-center justify-between p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all",
                generationMode === 'deep'
                  ? "border-brand bg-brand/5 shadow-md shadow-brand/5"
                  : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                  generationMode === 'deep' ? "bg-brand/15 text-brand" : "bg-brand/10 text-brand"
                )}>
                  <Brain size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-sm text-foreground" suppressHydrationWarning>
                      {t('form.generationDeepTitle', 'Otimização Profunda (Completa)')}
                    </h3>
                    <span className="inline-flex items-center rounded-md bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold text-brand uppercase tracking-wider" suppressHydrationWarning>
                      {t('form.generationDeepBadge', 'Recomendado')}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground/80 mt-0.5" suppressHydrationWarning>
                    {t('form.generationDeepDesc', 'Reescreve, reorganiza e alinha cada seção do currículo com os requisitos exatos da vaga. Máximo de compatibilidade ATS. (~60s)')}
                  </p>
                </div>
              </div>
              <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                {generationMode === 'deep' && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
              </div>
            </div>

            {/* Option 2: Fast */}
            <div
              data-canvas-interaction
              onClick={() => {
                onGenerationModeChange?.('fast');
              }}
              className={cn(
                "flex items-center justify-between p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all",
                generationMode === 'fast'
                  ? "border-brand bg-brand/5 shadow-md shadow-brand/5"
                  : "border-border/60 bg-surface/30 hover:border-brand/30 hover:bg-brand/5"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                  generationMode === 'fast' ? "bg-brand/15 text-brand" : "bg-brand/10 text-brand"
                )}>
                  <Zap size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-bold text-sm text-foreground" suppressHydrationWarning>
                      {t('form.generationFastTitle', 'Otimização Expressa (Básica)')}
                    </h3>
                    <span className="inline-flex items-center rounded-md bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground uppercase tracking-wider" suppressHydrationWarning>
                      {t('form.generationFastBadge', 'Super Rápido')}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground/80 mt-0.5" suppressHydrationWarning>
                    {t('form.generationFastDesc', 'Insere palavras-chave prioritárias e ajusta o formato sem reescrever o conteúdo. Bom para quem já tem um currículo sólido. (~30s)')}
                  </p>
                </div>
              </div>
              <div className="h-4 w-4 rounded-full border border-border flex items-center justify-center shrink-0 ml-2">
                {generationMode === 'fast' && <div className="h-2.5 w-2.5 rounded-full bg-brand animate-in zoom-in duration-200" />}
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Email Delivery */}
        {showEmailDelivery && emailNode && (
          <div className="animate-in fade-in duration-300">
            {emailNode}
          </div>
        )}
      </div>
    </div>
  );
}
