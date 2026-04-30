'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { ResumeData } from '@/types';
import { Button } from '@/components/ui/button';
import { Pencil, Loader2, AlertCircle } from 'lucide-react';
import { resumesService } from '@/services/resumes.service';

interface ResumePreviewCanvasProps {
  resumeId: string | null;
  resumeData: ResumeData | null;
  selectedTemplate: string;
  onEdit: () => void;
  hideEditOverlay?: boolean;
}

export default function ResumePreviewCanvas({
  resumeId,
  resumeData,
  selectedTemplate,
  onEdit,
  hideEditOverlay = false,
}: ResumePreviewCanvasProps) {
  const [previewHtml, setPreviewHtml] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [iframeHeight, setIframeHeight] = useState(900);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const handleRetry = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!resumeId || !resumeData) return;

    let cancelled = false;
    setIsPreviewLoading(true);
    setPreviewError(null);

    const timer = window.setTimeout(async () => {
      try {
        const response = await resumesService.previewHtml(resumeId, {
          templateId: selectedTemplate,
          resumeData,
        });
        if (!cancelled) {
          setPreviewHtml(response.html);
        }
      } catch (error) {
        if (!cancelled) {
          setPreviewError(
            error instanceof Error ? error.message : 'Falha ao renderizar preview.',
          );
        }
      } finally {
        if (!cancelled) {
          setIsPreviewLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [resumeId, resumeData, selectedTemplate, retryCount]);

  const handleIframeLoad = useCallback(() => {
    if (!iframeRef.current) return;
    try {
      const doc = iframeRef.current.contentDocument;
      if (!doc) return;
      const bodyHeight = doc.body?.scrollHeight ?? 0;
      const rootHeight = doc.documentElement?.scrollHeight ?? 0;
      const nextHeight = Math.max(bodyHeight, rootHeight, 900);
      setIframeHeight(nextHeight);
    } catch {
      setIframeHeight(900);
    }
  }, []);

  if (!resumeData) {
    return (
      <section className="flex h-[600px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-brand" />
        <p className="text-sm text-muted-foreground">Aguardando geração do currículo...</p>
      </section>
    );
  }

  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-white shadow-lg transition-all hover:shadow-xl">
      {/* Overlay Edit Button */}
      <div className={`absolute right-3 top-3 z-20 transition-opacity md:right-4 md:top-4 md:group-hover:opacity-100 ${hideEditOverlay ? 'pointer-events-none opacity-0' : 'opacity-100 md:opacity-0'}`}>
        <Button
          onClick={onEdit}
          size="sm"
          className="flex items-center gap-2 bg-brand/90 backdrop-blur-sm text-brand-foreground hover:bg-brand"
        >
          <Pencil className="h-4 w-4" />
          Editar Dados
        </Button>
      </div>

      <div className="relative min-h-[420px] w-full bg-white">
        {isPreviewLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/80 backdrop-blur-[2px]">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
            <p className="mt-4 text-xs font-medium uppercase tracking-widest text-muted-foreground">
              Renderizando Preview...
            </p>
          </div>
        )}

        {previewError ? (
          <div className="flex h-[600px] flex-col items-center justify-center p-8 text-center text-red-500">
            <AlertCircle className="mb-2 h-10 w-10" />
            <p className="text-sm font-medium">{previewError}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
              className="mt-4"
            >
              Tentar Novamente
            </Button>
          </div>
        ) : previewHtml ? (
          <iframe
            ref={iframeRef}
            title="Resume Preview"
            srcDoc={previewHtml}
            onLoad={handleIframeLoad}
            className="w-full border-none"
            style={{ height: `${iframeHeight}px` }}
            sandbox="allow-same-origin"
          />
        ) : (
          <div className="flex h-[600px] items-center justify-center text-sm text-muted-foreground">
            Preview indisponível.
          </div>
        )}
      </div>
    </div>
  );
}
