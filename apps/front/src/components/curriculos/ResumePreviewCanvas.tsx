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
  const PREVIEW_MIN_WIDTH = 680;
  const PREVIEW_MAX_WIDTH = 850;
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
    <div className="relative flex flex-col overflow-hidden rounded-lg border border-border/60 bg-white shadow-sm transition-all">
      <div className="absolute right-4 top-4 z-30 flex items-center gap-1 rounded-full border border-black/10 bg-white/90 p-1 backdrop-blur-md">
        <Button
          variant="ghost"
          size="icon-xs"
          className="h-6 w-6 text-slate-400 hover:text-slate-900"
          onClick={() => handleZoom('out')}
          disabled={zoom <= 75}
        >
          <ZoomOut className="h-3 w-3" />
        </Button>
        <span className="min-w-[32px] text-center text-[9px] font-black text-slate-500">
          {zoom}%
        </span>
        <Button
          variant="ghost"
          size="icon-xs"
          className="h-6 w-6 text-slate-400 hover:text-slate-900"
          onClick={() => handleZoom('in')}
          disabled={zoom >= 125}
        >
          <ZoomIn className="h-3 w-3" />
        </Button>
      </div>

      <div className="relative flex min-h-[500px] w-full items-start justify-center overflow-x-auto overflow-y-auto bg-slate-100/80 p-2 py-6 sm:p-3 md:p-6">
        {isPreviewLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
            <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
            <span className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Renderizando</span>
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
            className="origin-top shrink-0 transition-transform duration-200 ease-out"
            style={{
              width: `clamp(${PREVIEW_MIN_WIDTH}px, 92vw, ${PREVIEW_MAX_WIDTH}px)`,
              transform: `scale(${zoom / 100})`,
              marginBottom: `${(iframeHeight * (zoom / 100)) - iframeHeight}px`,
            }}
          >
            <iframe
              ref={iframeRef}
              title="Resume Preview"
              srcDoc={previewHtml}
              onLoad={handleIframeLoad}
              className="w-full border-none bg-white shadow-sm"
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
