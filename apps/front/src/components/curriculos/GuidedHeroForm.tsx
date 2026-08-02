'use client';

import { ChangeEvent, DragEvent, useRef, useState, useEffect, useMemo } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { FileUp, FileText, Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MIN_JOB_DESCRIPTION_LENGTH,
} from '@/lib/jobDescription';
import { useTranslation } from 'react-i18next';
import { ExampleJobsModal } from '@/components/canvas/ExampleJobsModal';
import OcrUploadArea, { OcrUploadAreaRef } from '@/components/canvas/OcrUploadArea';
import { toast } from '@/store/toastStore';
import { MOCK_JOBS, type SupportedLang } from '@/lib/mockJobs';

interface GuidedHeroFormProps {
  jobDescription: string;
  rawText: string;
  sourceMode: 'file' | 'rawText' | null;
  fileName: string | null;
  onJobDescriptionChange: (value: string) => void;
  onRawTextChange: (value: string) => void;
  onSourceModeChange?: (mode: 'file' | 'rawText') => void;
  onFileChange: (file: File | null) => void;
  isFlat?: boolean;
  widthVariant?: 'default' | 'wide';
  profileMode?: boolean;
  emailNode?: React.ReactNode;
  onJobModeChange?: (mode: 'text' | 'ocr' | 'example') => void;
  visibleStep: 'resume' | 'job';
  onNextStep?: () => void;
}

export default function GuidedHeroForm({
  jobDescription,
  rawText,
  sourceMode,
  fileName,
  onJobDescriptionChange,
  onRawTextChange,
  onSourceModeChange,
  onFileChange,
  isFlat = false,
  widthVariant = 'default',
  profileMode = false,
  emailNode,
  onJobModeChange,
  visibleStep,
  onNextStep,
}: GuidedHeroFormProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isExampleJobsOpen, setIsExampleJobsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [jobTab, setJobTab] = useState<'text' | 'ocr'>('text');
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
    setJobTab('text');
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

            setJobTab('ocr');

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
  const isJobShort = jobLength > 0 && jobLength < MIN_JOB_DESCRIPTION_LENGTH;
  const isRawTextShort = false;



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
        {/* Step 1: CV Upload (Moved up) */}
        {!profileMode && visibleStep === 'resume' ? (
          <div className="space-y-2" id="secao-curriculo">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground">
                {t('canvas.step1Title', { defaultValue: t('form.currentResume') })}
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
                    {mode === 'file' ? t('form.file') : t('form.text')}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {sourceMode === 'rawText' ? (
                <motion.div key="cv-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                  <Textarea
                    value={rawText}
                    onChange={(e) => onRawTextChange(e.target.value)}
                    placeholder={t('form.pasteResume')}
                    className={cn(
                      "h-32 min-h-[8rem] max-h-80 w-full resize-none rounded-xl border border-border bg-background p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/60 focus:border-brand focus:ring-1 focus:ring-brand/30",
                      isRawTextShort && "border-red-500/50"
                    )}
                  />
                  {onNextStep && (
                    <div className="flex justify-end">
                      <Button
                        type="button"
                        onClick={onNextStep}
                        disabled={!rawText.trim()}
                        className="px-6 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        {t('canvas.continueBtn', { defaultValue: 'Continuar' })}
                      </Button>
                    </div>
                  )}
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
                    <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileInput} className="hidden" />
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
                  <div className="text-center">
                    <p className="text-[11px] text-muted-foreground/80 font-medium" suppressHydrationWarning>
                      {t('canvas.step1Auxiliary', { defaultValue: 'PDF ou DOCX, até 5 MB. Você poderá revisar e editar o resultado depois.' })}
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        ) : null}

        {/* Step 2: Job Context (Moved down) */}
        {visibleStep === 'job' && (
          <div className="space-y-2" id="secao-vaga">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-foreground">
                {t('canvas.step2Title', { defaultValue: t('form.targetJob') })}
              </label>
              <div className="flex items-center gap-2">
                {/* Expand/collapse icon — subtle, outside the button group */}
                {jobLength > 0 && jobTab === 'text' && (
                  <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-muted-foreground/50 hover:text-foreground transition-colors"
                    title={isExpanded ? t('form.collapseField') : t('form.expandField')}
                    disabled={isOcrLoading}
                  >
                    {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  </button>
                )}

                <div className="flex gap-1 rounded-md border border-border p-0.5">
                  {/* Mode toggle: TEXTO | PRINT DA VAGA */}
                  {(['text', 'ocr'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        if (isOcrLoading) return;
                        setJobTab(mode);
                      }}
                      className={cn(
                        "rounded px-3 py-1 text-[11px] font-semibold uppercase tracking-wide transition-all",
                        jobTab === mode
                          ? "bg-brand/10 text-brand"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      disabled={isOcrLoading}
                    >
                      {mode === 'text' ? t('form.text') : t('form.jobPrint')}
                    </button>
                  ))}

                  {/* Example job button */}
                  <button
                    type="button"
                    onClick={() => setIsExampleJobsOpen(true)}
                    className={cn(
                      "rounded px-3 py-1 text-[11px] font-semibold uppercase tracking-wide transition-all",
                      "text-muted-foreground hover:text-foreground"
                    )}
                    disabled={isOcrLoading}
                  >
                    {t('form.useExample')}
                  </button>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {jobTab === 'ocr' ? (
                <motion.div
                  key="job-ocr"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <OcrUploadArea
                    ref={ocrUploadAreaRef}
                    onTextExtracted={handleTextExtracted}
                    targetLanguage={(i18n.language as 'pt' | 'en' | 'es') || 'pt'}
                    onLoadingChange={setIsOcrLoading}
                    onFilePreCheck={handleOcrPreCheck}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="job-text"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-1"
                >
                  {/* Counter row */}
                  <div className="flex items-center justify-end px-1">
                    <span className="text-[11px] tabular-nums text-muted-foreground/60">
                      {jobLength}/{MAX_JOB_DESCRIPTION_LENGTH}
                    </span>
                  </div>

                  <Textarea
                    ref={textareaRef}
                    id="formulario-geracao"
                    value={jobDescription}
                    maxLength={MAX_JOB_DESCRIPTION_LENGTH}
                    onPaste={(e) => handleJobDescriptionPaste(e.clipboardData.getData('text'))}
                    onChange={(e) => {
                      handleJobDescriptionChange(e.target.value);
                      onJobModeChange?.('text');
                    }}
                    placeholder={t('form.jobPlaceholder')}
                    className={cn(
                      "w-full resize-none rounded-xl border border-border bg-background p-4 text-sm leading-relaxed transition-all placeholder:text-muted-foreground/60 focus:border-brand focus:ring-1 focus:ring-brand/30",
                      isExpanded ? "h-[320px] sm:h-[500px] min-h-[250px] sm:min-h-[400px] max-h-[800px]" : "h-36 min-h-[9rem] max-h-80",
                      isJobShort && "border-red-500/50"
                    )}
                  />

                  {/* Mock job indicator — orange highlight, disappears when user edits */}
                  {activeMockJob && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium px-1 animate-in fade-in duration-200">
                      {t('form.exampleJobBadge', { title: activeMockJob.title[currentLang], company: activeMockJob.company })}
                    </p>
                  )}

                  {isJobShort && (
                    <p className="text-[11px] text-red-400">
                      {t('form.minChars', { min: MIN_JOB_DESCRIPTION_LENGTH })}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {visibleStep === 'job' && emailNode && (
          <div className="pt-2">
            {emailNode}
          </div>
        )}
      </div>

      <ExampleJobsModal
        open={isExampleJobsOpen}
        onOpenChange={setIsExampleJobsOpen}
        onSelect={(value) => {
          handleJobDescriptionChange(value);
          setJobTab('text');
          onJobModeChange?.('example');
        }}
      />
    </div>
  );
}
