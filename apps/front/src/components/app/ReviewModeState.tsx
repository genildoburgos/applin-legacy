'use client';

import { useEffect } from 'react';
import { ArrowLeft, Download, Link2, Loader2 } from 'lucide-react';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import MobileFixedDownloadButton from '@/components/curriculos/MobileFixedDownloadButton';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';
import type { ResumeDownloadOrigin } from '@/hooks/useResumeExport';

interface ReviewModeStateProps {
  resumeId: string | null;
  previewData: Record<string, unknown> | null;
  baseProfileData?: Record<string, unknown>;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onApplyEdits: (updates: Record<string, unknown>) => void;
  onFlushSave?: () => Promise<void> | void;
  isExporting: boolean;
  isCopyingLink: boolean;
  onDownloadPdf: (origin?: ResumeDownloadOrigin) => void;
  onCopyLink: () => void;
  onBackToList: () => void;
  onViewAnalysis?: () => void;
  onViewJobDescription?: () => void;
  onCreateNewVersion?: () => void;
  openEditOnLoad?: boolean;
}

export default function ReviewModeState({
  resumeId,
  previewData,
  selectedTemplate,
  onTemplateChange,
  onTemplateAttempt,
  onApplyEdits,
  onFlushSave,
  isExporting,
  isCopyingLink,
  onDownloadPdf,
  onCopyLink,
  onBackToList,
}: ReviewModeStateProps) {
  useEffect(() => {
    if (!resumeId) return;
    trackEvent('botao_download_visualizado', { resumeId, origin: 'review_mode' });
  }, [resumeId]);

  const handlePreviewStickyDownload = async () => {
    await onFlushSave?.();
    onDownloadPdf('preview_sticky');
  };

  const handleCopyLink = async () => {
    await onFlushSave?.();
    onCopyLink();
  };

  return (
    <div className="mx-auto max-w-[1700px] px-3 py-3 sm:px-4 md:px-5 lg:px-6">
      {/* Botão voltar */}
      <Button
        variant="ghost"
        size="sm"
        className="mb-3 -ml-2 text-xs text-muted-foreground hover:text-foreground"
        onClick={onBackToList}
      >
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Voltar
      </Button>

      {/* Layout de duas colunas */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[3fr_4fr]">
        {/* Coluna esquerda: Preview com header integrado */}
        <div className="min-w-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto">
          {/* Barra de ações desktop (download e copiar link) */}
          <div className="sticky top-0 z-20 mb-3 hidden lg:block">
            <div className="grid w-full grid-cols-[2.5rem_minmax(0,1fr)] items-stretch gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => void handleCopyLink()}
                disabled={isCopyingLink || isExporting}
                className="h-10 w-10 shrink-0 rounded-xl border-border/80 bg-background"
                aria-label="Copiar link do currículo"
                title="Copiar link do currículo"
              >
                {isCopyingLink ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Link2 className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="brand"
                size="lg"
                onClick={() => void handlePreviewStickyDownload()}
                disabled={isExporting}
                className="h-10 w-full rounded-xl text-sm font-semibold shadow-md shadow-brand/15"
              >
                {isExporting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Download className="mr-2 h-4 w-4" />
                )}
                Baixar currículo em PDF
              </Button>
            </div>
          </div>

          {/* Preview canvas — sem wrapper externo redundante */}
          <ResumePreviewCanvas
            resumeId={resumeId}
            resumeData={previewData}
            selectedTemplate={selectedTemplate}
            onTemplateChange={onTemplateChange}
            onTemplateAttempt={onTemplateAttempt}
            onSaveEdit={async (data) => {
              await onFlushSave?.();
              onApplyEdits(data);
            }}
          />
        </div>

        {/* Coluna direita: vazia — preview ocupa toda a largura relativa */}
        {/* O editor foi movido para o modal de edição acionado pelo header do canvas */}
      </section>

      {/* Botão fixo de download mobile */}
      <MobileFixedDownloadButton
        onDownloadPdf={() => onDownloadPdf('mobile_sticky')}
        onFlushSave={onFlushSave}
        isExporting={isExporting}
      />
    </div>
  );
}
