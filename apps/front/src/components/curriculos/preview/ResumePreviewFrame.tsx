import { SyntheticEvent, type Ref } from 'react';
import { AlertCircle, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  A4_PAGE_HEIGHT,
  IFRAME_BASE_WIDTH,
} from './resumePreview.constants';

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

interface ResumePreviewFrameProps {
  iframeHeight: number;
  iframeRef: Ref<HTMLIFrameElement>;
  isPreviewLoading: boolean;
  pageCount: number;
  previewError: string | null;
  previewHtml: string;
  t: ResultTranslate;
  zoom: number;
  onIframeLoad: (pageIndex: number, event: SyntheticEvent<HTMLIFrameElement>) => void;
  onRetry: () => void;
}

export function ResumePreviewFrame({
  iframeHeight,
  iframeRef,
  isPreviewLoading,
  pageCount,
  previewError,
  previewHtml,
  t,
  zoom,
  onIframeLoad,
  onRetry,
}: ResumePreviewFrameProps) {
  const scale = zoom / 100;
  const scaledWidth = IFRAME_BASE_WIDTH * scale;

  return (
    <div className="relative w-full overflow-x-auto bg-slate-50 py-3 lg:py-6">
      {isPreviewLoading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
          <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          <span className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            {t('canvas.rendering')}
          </span>
        </div>
      )}

      {previewError ? (
        <div className="flex h-[500px] flex-col items-center justify-center p-8 text-center text-red-500">
          <AlertCircle className="mb-2 h-10 w-10" />
          <p className="text-sm font-medium">{previewError}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-4"
          >
            Tentar Novamente
          </Button>
        </div>
      ) : previewHtml ? (
        <div className="flex flex-col items-center gap-6">
          {Array.from({ length: pageCount }, (_, pageIndex) => {
            const scaledPageHeight = A4_PAGE_HEIGHT * scale;

            return (
              <div
                key={pageIndex}
                className="mx-auto bg-white shadow-lg border border-slate-200/50 rounded-sm"
                style={{
                  width: `${scaledWidth}px`,
                  height: `${scaledPageHeight}px`,
                  overflow: 'hidden',
                  boxSizing: 'content-box',
                }}
              >
                <div
                  style={{
                    width: `${IFRAME_BASE_WIDTH}px`,
                    height: `${A4_PAGE_HEIGHT}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${IFRAME_BASE_WIDTH}px`,
                      height: `${iframeHeight}px`,
                      marginTop: `-${pageIndex * A4_PAGE_HEIGHT}px`,
                    }}
                  >
                    <iframe
                      ref={pageIndex === 0 ? iframeRef : undefined}
                      title={`Resume Preview Page ${pageIndex + 1}`}
                      srcDoc={previewHtml}
                      onLoad={(event) => onIframeLoad(pageIndex, event)}
                      className="border-none bg-white pointer-events-none"
                      style={{
                        width: `${IFRAME_BASE_WIDTH}px`,
                        height: `${iframeHeight}px`,
                      }}
                      sandbox="allow-same-origin"
                    />
                  </div>
                </div>
              </div>
            );
          })}
          {pageCount > 1 && (
            <div className="flex items-center justify-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-muted-foreground/60" />
              <span className="text-[11px] font-medium text-muted-foreground/70">
                {t('canvas.pages', { count: pageCount })}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex h-[500px] items-center justify-center text-sm text-muted-foreground">
          Preview indisponível.
        </div>
      )}
    </div>
  );
}
