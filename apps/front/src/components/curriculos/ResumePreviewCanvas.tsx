'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { ResumeData } from '@/types';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, ZoomIn, ZoomOut } from 'lucide-react';
import { resumesService } from '@/services/resumes.service';

interface ResumePreviewCanvasProps {
  resumeId: string | null;
  resumeData: ResumeData | null;
  selectedTemplate: string;
  hideEditOverlay?: boolean;
}

export default function ResumePreviewCanvas({
  resumeId,
  resumeData,
  selectedTemplate,
}: ResumePreviewCanvasProps) {
  const [previewHtml, setPreviewHtml] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [iframeHeight, setIframeHeight] = useState(900);
  const [zoom, setZoom] = useState(100);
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

  const handleZoom = (direction: 'in' | 'out' | 'reset') => {
    if (direction === 'in') setZoom(prev => Math.min(prev + 25, 125));
    else if (direction === 'out') setZoom(prev => Math.max(prev - 25, 75));
    else setZoom(100);
  };

  if (!resumeData) {
    return (
      <section className="flex h-[600px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-brand" />
        <p className="text-sm text-muted-foreground">Aguardando geração do currículo...</p>
      </section>
    );
  }

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-muted/20 shadow-lg transition-all hover:shadow-xl">
      {/* Header do Preview com Controles */}
      <div className="z-20 flex items-center justify-between border-b border-border bg-white/80 p-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border bg-white p-1 shadow-sm">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-brand"
              onClick={() => handleZoom('out')}
              disabled={zoom <= 75}
              title="Reduzir"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="min-w-[45px] text-center text-[10px] font-bold text-muted-foreground">
              {zoom}%
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-brand"
              onClick={() => handleZoom('in')}
              disabled={zoom >= 125}
              title="Aumentar"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* <Button
          onClick={onEdit}
          size="sm"
          className="flex items-center gap-2 bg-brand text-brand-foreground hover:opacity-90"
        >
          <Pencil className="h-4 w-4" />
          Editar currículo
        </Button> */}
      </div>

      <div className="relative flex min-h-[500px] w-full items-start justify-center overflow-auto p-4 py-8 md:p-8 lg:p-12">
        {isPreviewLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 px-6 backdrop-blur-sm">
            <div className="w-full max-w-[850px] overflow-hidden rounded-lg border border-border/60 bg-card/70 p-4 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="h-4 w-28 animate-pulse rounded bg-muted/70" />
                <div className="h-4 w-16 animate-pulse rounded bg-muted/60" />
              </div>
              <div className="space-y-3">
                <div className="h-3 w-11/12 animate-pulse rounded bg-muted/70" />
                <div className="h-3 w-10/12 animate-pulse rounded bg-muted/60" />
                <div className="h-3 w-8/12 animate-pulse rounded bg-muted/50" />
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="h-16 animate-pulse rounded bg-muted/60" />
                  <div className="h-16 animate-pulse rounded bg-muted/50" />
                </div>
                <div className="h-28 animate-pulse rounded bg-muted/55" />
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-brand" />
              Preparando preview premium do PDF...
            </div>
          </div>
        )}

        {previewError ? (
          <div className="flex h-[400px] flex-col items-center justify-center p-8 text-center text-red-500">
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
          <div 
            className="w-full max-w-[850px] origin-top transition-transform duration-200 ease-out"
            style={{ 
              transform: `scale(${zoom / 100})`,
              marginBottom: `${(iframeHeight * (zoom / 100)) - iframeHeight}px` 
            }}
          >
            <iframe
              ref={iframeRef}
              title="Resume Preview"
              srcDoc={previewHtml}
              onLoad={handleIframeLoad}
              className="w-full border-none bg-white shadow-2xl ring-1 ring-border/50"
              style={{ height: `${iframeHeight}px` }}
              sandbox="allow-same-origin"
            />
          </div>
        ) : (
          <div className="flex h-[400px] items-center justify-center text-sm text-muted-foreground">
            Preview indisponível.
          </div>
        )}
      </div>
    </div>
  );
}
