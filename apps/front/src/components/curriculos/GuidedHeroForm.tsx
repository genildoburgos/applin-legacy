'use client';

import { ChangeEvent, DragEvent, useRef, useState, useMemo } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { FileUp, FileText, FileImage, Loader2, Check, Briefcase, Scale, BarChart2, Paintbrush, Code2, Stethoscope, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MIN_JOB_DESCRIPTION_LENGTH,
} from '@/lib/jobDescription';
import { useTranslation } from 'react-i18next';
import { MOCK_JOBS, type SupportedLang } from '@/lib/mockJobs';
import { TEMPLATE_REGISTRY } from '@/lib/template-registry';
import type { CanvasStep, LegacyCanvasStep } from '@/features/canvas/domain';
import OcrUploadArea, { type OcrUploadAreaRef } from '@/components/canvas/OcrUploadArea';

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
  isNewResume?: boolean;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
  isFlat?: boolean;
  widthVariant?: 'default' | 'wide';
  profileMode?: boolean;
  emailNode?: React.ReactNode;
  jobMode?: 'text' | 'example';
  onJobModeChange?: (mode: 'text' | 'example') => void;
  onSkipJob?: () => void;
  onSourceModeChange?: (mode: 'file' | 'rawText' | null) => void;
  selectedTemplate?: string;
  onTemplateChange?: (templateId: string) => void;
  selectedLanguage?: 'pt' | 'en' | 'es';
  onLanguageChange?: (lang: 'pt' | 'en' | 'es') => void;
  visibleStep?: CanvasStep | LegacyCanvasStep;
  showJobLengthValidation?: boolean;
  extractionStatus?: 'idle' | 'processing' | 'completed' | 'failed';
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  isNewResume = false,
  onJobDescriptionChange,
  onRawTextChange,
  onFileChange,
  isFlat = false,
  widthVariant = 'default',
  emailNode,
  jobMode = 'text',
  onJobModeChange,
  onSkipJob,
  onSourceModeChange,
  selectedTemplate = 'harvard',
  onTemplateChange,
  selectedLanguage = 'pt',
  onLanguageChange,
  visibleStep,
  showJobLengthValidation = false,
  extractionStatus,
}: GuidedHeroFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const ocrUploadRef = useRef<OcrUploadAreaRef>(null);
  const hasTrackedExceededLimitRef = useRef(false);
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

  const jobLength = jobDescription.trim().length;
  const isJobShort = showJobLengthValidation && jobLength < MIN_JOB_DESCRIPTION_LENGTH;
  const remainingJobChars = Math.max(MIN_JOB_DESCRIPTION_LENGTH - jobLength, 0);
  const showJobCounter = jobLength >= MAX_JOB_DESCRIPTION_LENGTH - 500;
  const isRawTextShort = false;

  const isResumeStep = visibleStep === 'resume' || visibleStep === 'resume_method' || visibleStep === 'resume_input';
  const isJobStep = visibleStep === 'job' || visibleStep === 'job_method' || visibleStep === 'job_input';
  const showResumeMethod = isResumeStep && sourceMode === null && visibleStep !== 'resume_input';
  const showResumeInput = visibleStep === 'resume_input' || (visibleStep === 'resume' && sourceMode !== null);
  const showJobMethod = isJobStep && visibleStep === 'job_method';
  const showJobInput = visibleStep === 'job_input' || (visibleStep === 'job' && jobMode !== null);
  const showLanguage = visibleStep === 'language';
  const showTemplate = visibleStep === 'template';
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
                    placeholder={isNewResume ? 'Conte suas experiências, atividades e habilidades.' : t('form.pasteResume')}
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
                      fileName && (
                        extractionStatus === 'processing'
                          ? "border-brand/60 bg-brand/5"
                          : extractionStatus === 'failed'
                            ? "border-destructive/60 bg-destructive/5"
                            : "border-emerald-500/60 bg-emerald-500/10"
                      )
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
                          {extractionStatus === 'processing' ? (
                            <Loader2 className="h-5.5 w-5.5 animate-spin text-brand" />
                          ) : extractionStatus === 'failed' ? (
                            <div className="h-5.5 w-5.5 rounded-full bg-destructive/15 text-destructive flex items-center justify-center font-bold text-xs">⚠️</div>
                          ) : (
                            <FileText className="text-brand" size={22} />
                          )}
                          <span className="max-w-[260px] truncate text-sm font-medium text-foreground">{fileName}</span>
                          <span className={cn(
                            "text-[11px] font-semibold uppercase tracking-wide",
                            extractionStatus === 'processing' && "text-brand",
                            extractionStatus === 'failed' && "text-destructive",
                            (extractionStatus === 'completed' || !extractionStatus) && "text-emerald-400"
                          )}>
                            {extractionStatus === 'processing' 
                              ? t('form.processing', 'Analisando currículo...') 
                              : extractionStatus === 'failed' 
                                ? t('form.failed', 'Erro ao ler arquivo') 
                                : t('form.ready', 'Pronto')}
                          </span>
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
                  <button
                    type="button"
                    data-canvas-interaction
                    onClick={() => onSourceModeChange?.('rawText')}
                    className="mx-auto block text-[11px] font-semibold text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
                  >
                    {t('form.preferPasteResume', 'Prefiro colar o texto do currículo')}
                  </button>
                </div>
              )}
            </AnimatePresence>
            {sourceMode === 'rawText' && (
              <button
                type="button"
                data-canvas-interaction
                onClick={() => onSourceModeChange?.('file')}
                className="mx-auto block text-[11px] font-semibold text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
              >
                {t('form.preferUploadResume', 'Prefiro enviar um arquivo')}
              </button>
            )}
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
            <div className="flex items-center justify-end gap-2 text-[11px] font-semibold text-muted-foreground">
              <span>{jobMode === 'example' ? t('form.preferPasteJob', 'Prefiro colar a descrição') : t('form.useExampleJob', 'Ou use uma vaga de exemplo')}</span>
              <button
                type="button"
                data-canvas-interaction
                onClick={() => onJobModeChange?.(jobMode === 'example' ? 'text' : 'example')}
                className="text-brand underline-offset-2 transition-colors hover:text-foreground hover:underline"
              >
                {jobMode === 'example' ? t('form.pasteJobDescription', 'Colar descrição') : t('form.viewExamples', 'Ver exemplos')}
              </button>
            </div>
            <AnimatePresence mode="wait">
              {jobMode === 'example' ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3.5 p-1 w-full max-h-none overflow-visible pr-0 lg:max-h-[30rem] lg:overflow-y-auto lg:pr-2 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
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
                        "w-full resize-none rounded-xl border border-border bg-background p-4 pr-12 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/60 focus:border-brand focus:ring-1 focus:ring-brand/30 h-64 min-h-[16rem]",
                        isJobShort && "border-red-500/50"
                      )}
                    />
                    <OcrUploadArea
                      ref={ocrUploadRef}
                      hiddenTriggerOnly
                      targetLanguage={selectedLanguage}
                      onLoadingChange={setIsOcrLoading}
                      onTextExtracted={(text) => onJobDescriptionChange(text)}
                    />
                    <button
                      type="button"
                      data-canvas-interaction
                      onClick={() => ocrUploadRef.current?.openFileDialog()}
                      disabled={isOcrLoading}
                      aria-label={t('form.addJobPrint', 'Ler imagem da vaga')}
                      title={t('form.addJobPrint', 'Ler imagem da vaga')}
                      className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-brand/10 hover:text-brand disabled:cursor-wait disabled:opacity-60"
                    >
                      {isOcrLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileImage className="h-4 w-4" />}
                    </button>
                  </div>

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
            {onSkipJob && (
              <button
                type="button"
                data-canvas-interaction
                onClick={onSkipJob}
                className="mx-auto block text-[11px] font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
              >
                {t('form.noJobYet', 'Ainda não tenho uma vaga')}
              </button>
            )}
          </div>
        )}

        {/* Step 5: Language Selection */}
        {showLanguage && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in duration-300">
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full p-1">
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
                    <div className="relative w-full aspect-[3/4] overflow-hidden border-b border-border/40 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={tpl.largePath}
                        alt={tpl.displayName} 
                        className="h-full w-full scale-[1.08] object-cover object-top transition-transform duration-300 group-hover:scale-[1.1]"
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
