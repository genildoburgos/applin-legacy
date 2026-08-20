'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ChevronDown, FileText, Loader2, Upload, UploadCloud, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import OcrUploadArea, { type OcrUploadAreaRef } from '@/components/canvas/OcrUploadArea';
import PdfPagePreview from '@/components/canvas/PdfPagePreview';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';
import { useKitCandidaturaAnalytics } from '../../hooks/useKitCandidaturaAnalytics';
import { validateFile, validateResumeText } from '../../lib/validation';
import { RESUME_TEXT_MIN_LENGTH, RESUME_TEXT_MAX_LENGTH, MAX_FILE_SIZE_BYTES } from '../../lib/constants';
import { StepNavigation } from '../shared/StepNavigation';

export function ResumeStep() {
  const draft = useKitCandidaturaStore((s) => s.draft);
  const updateDraft = useKitCandidaturaStore((s) => s.updateDraft);
  const goNext = useKitCandidaturaStore((s) => s.goNext);
  const goBack = useKitCandidaturaStore((s) => s.goBack);
  const { trackStepBackClicked } = useKitCandidaturaAnalytics();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const ocrRef = useRef<OcrUploadAreaRef>(null);
  const [mode, setMode] = useState<'file' | 'text' | 'ocr' | null>(draft.resumeMode);
  const [rawText, setRawText] = useState(draft.resumeRawText);
  const [fileName, setFileName] = useState<string | null>(draft.resumeFileName);
  const [fileBase64, setFileBase64] = useState<string | null>(draft.resumeFileBase64);
  const [fileMimeType, setFileMimeType] = useState<string | null>(draft.resumeFileMimeType);
  const [fileObject, setFileObject] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState(false);
  const [pdfTimedOut, setPdfTimedOut] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [textTouched, setTextTouched] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  const isTextValid = validateResumeText(rawText);
  const hasFileContent = fileBase64 !== null && fileName !== null;
  const canContinue = mode === 'file' ? hasFileContent : (mode === 'text' || mode === 'ocr') ? isTextValid : false;

  const showTextError = textTouched && mode === 'text' && !isTextValid && rawText.trim().length > 0;

  useEffect(() => {
    if (!fileObject || fileMimeType !== 'application/pdf' || pdfError) return;
    const timeout = window.setTimeout(() => setPdfTimedOut(true), 10_000);
    return () => window.clearTimeout(timeout);
  }, [fileObject, fileMimeType, pdfError]);

  useEffect(() => () => {
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
  }, [imagePreviewUrl]);

  const switchToFile = useCallback(() => {
    setMode('file');
    setRawText('');
    setTextTouched(false);
  }, []);

  const switchToText = useCallback(() => {
    setMode('text');
    setFileName(null);
    setFileBase64(null);
    setFileMimeType(null);
    setFileObject(null);
    setImagePreviewUrl(null);
    setPdfError(false);
    setFileError(null);
  }, []);

  const processFile = useCallback(async (file: File) => {
    setFileError(null);

    const isPreviewImage = file.type === 'image/jpeg' || file.type === 'image/png';
    if ((!validateFile(file.type, file.size) && !isPreviewImage) || file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileError('Arquivo excede o limite de 5MB.');
      } else {
        setFileError('Formato não suportado. Use PDF ou DOCX.');
      }
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = '';
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);

      setFileName(file.name);
      setFileBase64(base64);
      setFileMimeType(file.type);
      setFileObject(file);
      setImagePreviewUrl(isPreviewImage ? URL.createObjectURL(file) : null);
      setPdfError(false);
      setPdfTimedOut(false);
      setMode('file');
      setRawText('');
      setTextTouched(false);
      setPreviewCollapsed(false);
    } catch {
      setFileError('Erro ao ler o arquivo. Tente novamente.');
    }
  }, []);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
    e.target.value = '';
  }, [processFile]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  }, [processFile]);

  const removeFile = useCallback(() => {
    setFileName(null);
    setFileBase64(null);
    setFileMimeType(null);
    setFileObject(null);
    setImagePreviewUrl(null);
    setPdfError(false);
    setFileError(null);
  }, []);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setRawText(value);
    if (!textTouched) setTextTouched(true);
    if (mode !== 'text') {
      switchToText();
    }
  };

  const handleContinue = () => {
    if (!canContinue) return;
    const saveMode = mode === 'ocr' ? 'text' : mode;
    updateDraft({
      resumeMode: saveMode,
      resumeRawText: saveMode === 'text' ? rawText : '',
      resumeFileBase64: saveMode === 'file' ? fileBase64 : null,
      resumeFileName: saveMode === 'file' ? fileName : null,
      resumeFileMimeType: saveMode === 'file' ? fileMimeType : null,
    });
    goNext();
  };

  const handleBack = () => {
    const saveMode = mode === 'ocr' ? 'text' : mode;
    updateDraft({
      resumeMode: saveMode,
      resumeRawText: rawText,
      resumeFileBase64: fileBase64,
      resumeFileName: fileName,
      resumeFileMimeType: fileMimeType,
    });
    trackStepBackClicked('resume');
    goBack();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <p className="text-sm text-muted-foreground">
          Envie seu currículo atual. Mesmo que esteja desatualizado, ele será a base da nova versão.
        </p>

        {/* Mode tabs */}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={switchToFile}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors',
              mode === 'file' || (!mode && !rawText)
                ? 'border-brand bg-brand/5 ring-1 ring-brand/30 font-medium text-slate-900'
                : 'border-slate-200 text-slate-600 hover:border-slate-300',
            )}
          >
            <Upload className="h-4 w-4" />
            Upload
          </button>
          <button
            type="button"
            onClick={switchToText}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors',
              mode === 'text'
                ? 'border-brand bg-brand/5 ring-1 ring-brand/30 font-medium text-slate-900'
                : 'border-slate-200 text-slate-600 hover:border-slate-300',
            )}
          >
            <FileText className="h-4 w-4" />
            Colar texto
          </button>
          <button
            type="button"
            onClick={() => setMode('ocr')}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors',
              mode === 'ocr'
                ? 'border-brand bg-brand/5 ring-1 ring-brand/30 font-medium text-slate-900'
                : 'border-slate-200 text-slate-600 hover:border-slate-300',
            )}
          >
            <Camera className="h-4 w-4" />
            Foto
          </button>
        </div>

        {/* File upload area */}
        {(mode === 'file' || mode === null) && (
          <div className="mt-4 space-y-3">
            {!hasFileContent ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className={cn(
                  'group flex min-h-[180px] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-all',
                  isDragging
                    ? 'border-brand bg-brand/10 scale-[1.01]'
                    : 'border-brand/40 bg-brand/[0.03] hover:border-brand hover:bg-brand/5',
                )}
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand transition-transform group-hover:scale-105">
                  <UploadCloud className="h-7 w-7" />
                </span>
                <span className="text-sm font-bold text-slate-900">
                  Envie seu currículo
                </span>
                <span className="text-xs text-slate-500">
                  Arraste ou clique para selecionar · PDF ou DOCX · máx. 5MB
                </span>
              </div>
            ) : (
              /* File uploaded — collapsible preview */
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <button
                  type="button"
                  className="flex min-h-[62px] w-full items-center justify-between gap-3 p-3 text-left transition hover:bg-slate-50"
                  onClick={() => setPreviewCollapsed(!previewCollapsed)}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <FileText className="h-6 w-6 shrink-0 text-brand" />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-slate-900">Currículo submetido</span>
                      <span className="block truncate text-xs text-slate-500">{fileName}</span>
                    </span>
                  </span>
                  <ChevronDown className={cn(
                    'h-5 w-5 shrink-0 text-slate-400 transition-transform',
                    !previewCollapsed && 'rotate-180',
                  )} />
                </button>

                {!previewCollapsed && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-3">
                    <div className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-xl bg-muted p-4 text-center">
                      {fileMimeType === 'application/pdf' && fileObject && !pdfError ? (
                        <div className="relative w-full max-w-[280px]">
                          <PdfPagePreview file={fileObject} onError={() => setPdfError(true)} />
                          {pdfTimedOut && <span className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" />O preview ainda está carregando...</span>}
                        </div>
                      ) : imagePreviewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- object URLs are local and unsupported by next/image
                        <img src={imagePreviewUrl} alt="Prévia do currículo enviado" className="h-auto max-w-[280px] object-contain" />
                      ) : (
                        <>
                          <FileText className="h-10 w-10 text-brand/70" />
                          <span className="text-xs font-medium text-muted-foreground">
                            {fileMimeType === 'application/pdf' ? 'Documento PDF' : 'Documento Word'}
                          </span>
                          <span className="text-[11px] text-muted-foreground">Pronto para processamento</span>
                        </>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-[11px] text-slate-500">
                        Confira se enviou o arquivo correto.
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile();
                        }}
                        className="h-7 gap-1 text-xs text-slate-500 hover:text-destructive"
                      >
                        <X className="h-3.5 w-3.5" />
                        Remover
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileSelect}
              className="hidden"
            />
            {fileError && (
              <p className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-center text-xs font-semibold text-destructive">
                {fileError}
              </p>
            )}
          </div>
        )}

        {/* Text paste area */}
        {mode === 'text' && (
          <div className="mt-4">
            <textarea
              value={rawText}
              onChange={handleTextChange}
              onBlur={() => setTextTouched(true)}
              maxLength={RESUME_TEXT_MAX_LENGTH}
              placeholder="Cole o conteúdo do seu currículo aqui..."
              rows={10}
              className="w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25 focus:outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between">
              {showTextError ? (
                <p className="text-xs text-destructive">
                  Mínimo de {RESUME_TEXT_MIN_LENGTH} caracteres.
                </p>
              ) : (
                <span />
              )}
              <p className="text-xs text-muted-foreground">
                {rawText.trim().length}/{RESUME_TEXT_MAX_LENGTH}
              </p>
            </div>
          </div>
        )}

        {/* OCR image upload area */}
        {mode === 'ocr' && (
          <div className="mt-4">
            <OcrUploadArea
              ref={ocrRef}
              onTextExtracted={(text) => {
                setRawText(text);
                setMode('text');
                setTextTouched(true);
              }}
              onLoadingChange={setOcrLoading}
              targetLanguage="pt"
            />
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Tire uma foto ou envie uma imagem do seu currículo. O texto será extraído automaticamente.
            </p>
          </div>
        )}

        {/* Helper text */}
        <p className="mt-4 text-center text-xs leading-relaxed text-slate-500">
          Seu currículo é usado para preparar sua análise e seus materiais.
        </p>
      </div>

      <StepNavigation
        onContinue={handleContinue}
        onBack={handleBack}
        continueDisabled={!canContinue || ocrLoading}
      />
    </div>
  );
}
