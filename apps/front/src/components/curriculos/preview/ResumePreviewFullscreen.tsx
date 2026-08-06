import { SyntheticEvent, type Ref } from 'react';
import { ChevronDown, FileText, Minimize2, Pencil, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  A4_PAGE_HEIGHT,
  IFRAME_BASE_WIDTH,
  MAX_ZOOM,
  MIN_ZOOM,
} from './resumePreview.constants';

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

interface ResumePreviewFullscreenProps {
  canChangeTemplate: boolean;
  canEdit: boolean;
  fullscreenIframeHeight: number;
  fullscreenIframeRef: Ref<HTMLIFrameElement>;
  fullscreenZoom: number;
  hasJobDescription: boolean;
  isOpen: boolean;
  isPublicPaywallEdit: boolean;
  previewHtml: string;
  safeTemplate: string;
  t: ResultTranslate;
  onEdit: () => void;
  onIframeLoad: (pageIndex: number, event: SyntheticEvent<HTMLIFrameElement>) => void;
  onOpenChange: (open: boolean) => void;
  onOpenJobDescription: () => void;
  onOpenTemplatePicker: () => void;
  onZoom: (direction: 'in' | 'out') => void;
}

export function ResumePreviewFullscreen({
  canChangeTemplate,
  canEdit,
  fullscreenIframeHeight,
  fullscreenIframeRef,
  fullscreenZoom,
  hasJobDescription,
  isOpen,
  isPublicPaywallEdit,
  previewHtml,
  safeTemplate,
  t,
  onEdit,
  onIframeLoad,
  onOpenChange,
  onOpenJobDescription,
  onOpenTemplatePicker,
  onZoom,
}: ResumePreviewFullscreenProps) {
  const scale = fullscreenZoom / 100;
  const scaledWidth = IFRAME_BASE_WIDTH * scale;
  const pageCount = Math.max(Math.ceil((fullscreenIframeHeight - 10) / A4_PAGE_HEIGHT), 1);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] md:w-full h-[90vh] sm:h-[92vh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl" showCloseButton={false}>
        <div className="flex items-center justify-between gap-3 border-b border-border/50 bg-surface/60 backdrop-blur-sm px-4 py-2.5 shrink-0">
          {canChangeTemplate ? (
            <button
              type="button"
              onClick={onOpenTemplatePicker}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              {t(`canvas.template_${safeTemplate}`)}
              <ChevronDown className="h-3 w-3 opacity-50" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-muted-foreground">
              {t(`canvas.template_${safeTemplate}`)}
            </div>
          )}

          <div className="flex items-center gap-3">
            <DialogTitle className="text-sm font-semibold text-foreground hidden sm:block">
              {t('canvas.previewResume')}
            </DialogTitle>
            <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-background/60 px-1 py-0.5">
              <Button
                variant="ghost"
                size="icon-xs"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={() => onZoom('out')}
                disabled={fullscreenZoom <= MIN_ZOOM}
                aria-label={t('canvas.zoomOut')}
              >
                <ZoomOut className="h-3 w-3" />
              </Button>
              <span className="min-w-[36px] select-none text-center text-[11px] font-bold tabular-nums text-muted-foreground">
                {fullscreenZoom}%
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={() => onZoom('in')}
                disabled={fullscreenZoom >= MAX_ZOOM}
                aria-label={t('canvas.zoomIn')}
              >
                <ZoomIn className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasJobDescription && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onOpenJobDescription}
                className="h-7 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <FileText className="h-3 w-3" />
                <span className="hidden sm:inline">{t('canvas.job')}</span>
              </Button>
            )}
            {canEdit && !isPublicPaywallEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                className="h-7 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <Pencil className="h-3 w-3" />
                <span className="hidden sm:inline">{t('canvas.edit')}</span>
              </Button>
            )}
            {canEdit && isPublicPaywallEdit && (
              <Button
                variant="brand"
                size="sm"
                onClick={onEdit}
                className="h-7 min-w-[86px] gap-1.5 rounded-lg px-3.5 text-xs font-bold shadow-sm shadow-brand/20 hover:shadow-brand/40 transition-all"
              >
                <Pencil className="h-3 w-3" />
                <span>{t('canvas.edit')}</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-7 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
              aria-label={t('canvas.closeExpandedPreview')}
            >
              <Minimize2 className="h-3 w-3" />
              <span className="hidden sm:inline">{t('canvas.close')}</span>
            </Button>
          </div>
        </div>

        <DialogDescription className="sr-only">
          {t('canvas.fullscreenPreviewDesc')}
        </DialogDescription>
        <div className="flex-1 overflow-auto bg-slate-50 py-6">
          {previewHtml && (
            <div className="flex flex-col items-center gap-6">
              {Array.from({ length: pageCount }, (_, pageIndex) => {
                const scaledPageHeight = A4_PAGE_HEIGHT * scale;

                return (
                  <div
                    key={pageIndex}
                    className="mx-auto bg-white shadow-xl border border-slate-200/50 rounded-sm"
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
                          height: `${fullscreenIframeHeight}px`,
                          marginTop: `-${pageIndex * A4_PAGE_HEIGHT}px`,
                        }}
                      >
                        <iframe
                          ref={pageIndex === 0 ? fullscreenIframeRef : undefined}
                          title={`Resume Preview Fullscreen Page ${pageIndex + 1}`}
                          srcDoc={previewHtml}
                          onLoad={(event) => onIframeLoad(pageIndex, event)}
                          className="border-none bg-white pointer-events-none"
                          style={{
                            width: `${IFRAME_BASE_WIDTH}px`,
                            height: `${fullscreenIframeHeight}px`,
                          }}
                          sandbox="allow-same-origin"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
              {pageCount > 1 && (
                <div className="flex items-center justify-center gap-1.5 pb-2">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground/60" />
                  <span className="text-[11px] font-medium text-muted-foreground/70">
                    {t('canvas.pages', { count: pageCount })}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
