'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, AlertCircle, ZoomIn, ZoomOut } from 'lucide-react';
import { resumesService } from '@/services/resumes.service';

interface ResumePreviewCanvasProps {
  resumeId: string | null;
  resumeData: Record<string, unknown> | null;
  selectedTemplate: string;
  hideEditOverlay?: boolean;
  isPublic?: boolean;
}

export default function ResumePreviewCanvas({
  resumeId,
  resumeData,
  selectedTemplate,
  isPublic = false,
}: ResumePreviewCanvasProps) {
  const PREVIEW_MIN_WIDTH = 680;
  const PREVIEW_MAX_WIDTH = 850;
  const MOBILE_BREAKPOINT = 768;
  const DEFAULT_MIN_ZOOM = 75;
  const ABSOLUTE_MIN_ZOOM = 45;
  const MAX_ZOOM = 125;
  const ZOOM_STEP = 5;
  const [previewHtml, setPreviewHtml] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [iframeHeight, setIframeHeight] = useState(900);
  const [zoom, setZoom] = useState(100);
  const [minZoom, setMinZoom] = useState(DEFAULT_MIN_ZOOM);
  const [hasManualZoom, setHasManualZoom] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const previewViewportRef = useRef<HTMLDivElement | null>(null);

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
        const payload = { templateId: selectedTemplate, resumeData };
        const response = isPublic
          ? await resumesService.previewHtmlPublic(resumeId, payload)
          : await resumesService.previewHtml(resumeId, payload);
          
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
  }, [isPublic, resumeId, resumeData, selectedTemplate, retryCount]);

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

  const calculateMobileFitZoom = useCallback(() => {
    if (!previewViewportRef.current) return DEFAULT_MIN_ZOOM;
    const availableWidth = Math.max(previewViewportRef.current.clientWidth - 24, 280);
    const fitZoom = Math.floor((availableWidth / PREVIEW_MIN_WIDTH) * 100);
    return Math.max(ABSOLUTE_MIN_ZOOM, Math.min(fitZoom, 100));
  }, [PREVIEW_MIN_WIDTH]);

  useEffect(() => {
    const syncResponsiveZoom = () => {
      if (typeof window === 'undefined') return;
      const isMobileViewport = window.innerWidth < MOBILE_BREAKPOINT;
      const fitZoom = calculateMobileFitZoom();

      if (!isMobileViewport) {
        setMinZoom(DEFAULT_MIN_ZOOM);
        if (!hasManualZoom) {
          setZoom(fitZoom < 100 ? fitZoom : 100);
        }
        return;
      }

      const nextMinZoom = Math.max(
        ABSOLUTE_MIN_ZOOM,
        Math.min(fitZoom, DEFAULT_MIN_ZOOM),
      );

      setMinZoom(nextMinZoom);
      setZoom((prev) => {
        if (!hasManualZoom) return fitZoom;
        return Math.max(prev, nextMinZoom);
      });
    };

    syncResponsiveZoom();

    const resizeObserver = previewViewportRef.current
      ? new ResizeObserver(syncResponsiveZoom)
      : null;

    if (previewViewportRef.current && resizeObserver) {
      resizeObserver.observe(previewViewportRef.current);
    }

    window.addEventListener('resize', syncResponsiveZoom);
    return () => {
      window.removeEventListener('resize', syncResponsiveZoom);
      resizeObserver?.disconnect();
    };
  }, [calculateMobileFitZoom, hasManualZoom]);

  useEffect(() => {
    setHasManualZoom(false);
  }, [resumeId, selectedTemplate]);

  const handleZoom = (direction: 'in' | 'out' | 'reset') => {
    if (direction === 'reset') {
      setHasManualZoom(false);
      if (typeof window !== 'undefined' && window.innerWidth < MOBILE_BREAKPOINT) {
        setZoom(calculateMobileFitZoom());
        return;
      }
      setZoom(100);
      return;
    }

    setHasManualZoom(true);
    if (direction === 'in') setZoom((prev) => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
    else if (direction === 'out') setZoom((prev) => Math.max(prev - ZOOM_STEP, minZoom));
  };

  if (!resumeData) {
    return (
      <section className="flex h-[600px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-brand" />
        <p className="text-sm text-muted-foreground">Aguardando geração do currículo...</p>
      </section>
    );
  }

  // Calculate layout parameters
  const clientWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const baseWidth = Math.max(
    PREVIEW_MIN_WIDTH,
    Math.min(Math.floor(clientWidth * 0.92), PREVIEW_MAX_WIDTH)
  );
  const scale = zoom / 100;
  const scaledWidth = baseWidth * scale;
  const scaledHeight = iframeHeight * scale;

  return (
    <div className="relative flex flex-col overflow-hidden rounded-lg border border-border/60 bg-white shadow-sm transition-all">
      <div className="absolute right-4 top-4 z-30 flex items-center gap-1 rounded-full border border-black/10 bg-white/90 p-1 backdrop-blur-md">
        <Button
          variant="ghost"
          size="icon-xs"
          className="h-6 w-6 text-slate-400 hover:text-slate-900"
          onClick={() => handleZoom('out')}
          disabled={zoom <= minZoom}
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
          disabled={zoom >= MAX_ZOOM}
        >
          <ZoomIn className="h-3 w-3" />
        </Button>
      </div>

      <div
        ref={previewViewportRef}
        className="relative flex min-h-[500px] w-full items-start justify-center overflow-x-auto overflow-y-auto bg-slate-100/80 p-2 py-6 sm:p-3 md:p-6"
      >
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
            className="shrink-0 transition-all duration-200 ease-out"
            style={{
              width: `${scaledWidth}px`,
              height: `${scaledHeight}px`,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              className="origin-top-left transition-transform duration-200 ease-out"
              style={{
                width: `${baseWidth}px`,
                height: `${iframeHeight}px`,
                transform: `scale(${scale})`,
                position: 'absolute',
                top: 0,
                left: 0,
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
