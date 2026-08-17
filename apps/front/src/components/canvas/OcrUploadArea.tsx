'use client';

import { useState, DragEvent, ChangeEvent, useRef, forwardRef, useImperativeHandle } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { Loader2, FileImage, Clipboard } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { toast } from '@/store/toastStore';
import { ocrService, OcrProgress } from '@/services/ocr.service';

interface OcrUploadAreaProps {
  onTextExtracted: (text: string) => void;
  targetLanguage?: 'pt';
  onLoadingChange?: (loading: boolean) => void;
  onFilePreCheck?: () => boolean | Promise<boolean>;
  hiddenTriggerOnly?: boolean;
}

export interface OcrUploadAreaRef {
  processFile: (file: File) => Promise<void>;
  openFileDialog: () => void;
}

const SUPPORTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const OcrUploadArea = forwardRef<OcrUploadAreaRef, OcrUploadAreaProps>(
  ({ onTextExtracted, targetLanguage = 'pt', onLoadingChange, onFilePreCheck, hiddenTriggerOnly = false }, ref) => {
    const { t } = useSafeTranslation();
    const [isDragging, setIsDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState<OcrProgress | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const processFile = async (file: File) => {
      if (!SUPPORTED_MIME_TYPES.includes(file.type)) {
        toast.error(t('form.ocrInvalidFormat'));
        return;
      }

      if (onFilePreCheck) {
        const proceed = await onFilePreCheck();
        if (!proceed) return;
      }

      setLoading(true);
      onLoadingChange?.(true);
      setProgress({ status: 'initializing', progress: 0 });

      try {
        const text = await ocrService.extractText(file, targetLanguage, (p) => {
          setProgress(p);
        });
        onTextExtracted(text);
      } catch (error) {
        console.error('OCR Extraction failed:', error);
        toast.error(t('canvas.errorGeneric'));
      } finally {
        setLoading(false);
        onLoadingChange?.(false);
        setProgress(null);
      }
    };

    // Handle drag events
    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!loading) {
        setIsDragging(true);
      }
    };

    const handleDragLeave = () => {
      setIsDragging(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (loading) return;

      const file = e.dataTransfer.files?.[0];
      if (file) {
        void processFile(file);
      }
    };

    // Handle manual selection
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        void processFile(file);
      }
    };

    // Click handler to open file dialog
    const handleClick = () => {
      if (!loading) {
        fileInputRef.current?.click();
      }
    };

    useImperativeHandle(ref, () => ({
      processFile,
      openFileDialog: handleClick,
    }));

    // Local clipboard paste event listener for the container
    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
      if (loading) return;
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void processFile(file);
          }
          break;
        }
      }
    };

    if (hiddenTriggerOnly) {
      return (
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".png,.jpg,.jpeg,.webp"
          className="hidden"
        />
      );
    }

    return (
      <div
        onPaste={handlePaste}
        tabIndex={0} // Makes it focusable to receive paste events directly
        className="outline-none"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".png,.jpg,.jpeg,.webp"
          className="hidden"
        />

        <motion.div
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "group flex min-h-[144px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-background transition-all hover:border-brand/50 select-none p-4 text-center focus-visible:ring-2 focus-visible:ring-brand/35 focus-visible:border-brand",
            isDragging && "border-brand bg-brand/10",
            loading && "cursor-not-allowed border-muted-foreground/30 bg-muted/5 hover:border-muted-foreground/30"
          )}
          animate={{ scale: isDragging ? 1.01 : 1 }}
          transition={{ duration: 0.15 }}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-3 p-2">
              <Loader2 className="text-brand animate-spin" size={28} />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground" suppressHydrationWarning>
                  {t('form.ocrExtracting')}
                </p>
                {progress && progress.progress > 0 && (
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {Math.round(progress.progress * 100)}%
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 p-2">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-brand/5 text-brand border border-brand/10 transition-all duration-300 group-hover:scale-105 group-hover:bg-brand/10 group-hover:border-brand/20 shadow-sm">
                <FileImage className="h-6 w-6 stroke-[1.5] text-brand/80" />
                <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-background border border-border text-muted-foreground shadow-sm">
                  <Clipboard className="h-3 w-3 stroke-[2] text-muted-foreground/70" />
                </div>
              </div>
              <div className="space-y-1">
                {/* Desktop: drag + Ctrl+V instructions */}
                <p className="hidden sm:flex text-sm font-semibold text-foreground/85 leading-relaxed items-center justify-center flex-wrap gap-x-1" suppressHydrationWarning>
                  <span>{t('form.dragOrClick')}</span>
                  <span className="text-muted-foreground/60 font-normal text-xs">{t('form.ocrPastePre')}</span>
                  <kbd className="pointer-events-none inline-flex h-5 select-none items-center rounded border border-border bg-muted/60 px-1.5 align-middle font-mono text-[9px] font-bold text-muted-foreground shadow-sm leading-none">
                    Ctrl + V
                  </kbd>
                  <span className="text-muted-foreground/60 font-normal text-xs">{t('form.ocrPastePost')}</span>
                </p>
                {/* Mobile: simplified tap instruction */}
                <p className="flex sm:hidden text-sm font-semibold text-foreground/85 leading-relaxed items-center justify-center" suppressHydrationWarning>
                  <span>{t('form.ocrTapToUpload')}</span>
                </p>
                <p className="text-[10px] tracking-wider text-muted-foreground/45 uppercase font-bold" suppressHydrationWarning>
                  {t('form.ocrSupportedFormats')}
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    );
  }
);

OcrUploadArea.displayName = 'OcrUploadArea';

export default OcrUploadArea;
