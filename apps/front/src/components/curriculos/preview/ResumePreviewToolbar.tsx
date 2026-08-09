import { ChevronDown, FileText, Maximize2, Pencil, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  MAX_ZOOM,
  MIN_ZOOM,
} from './resumePreview.constants';

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

interface ResumePreviewToolbarProps {
  canChangeTemplate: boolean;
  canEdit: boolean;
  canOpenFullscreen: boolean;
  hasJobDescription: boolean;
  isPublicPaywallEdit: boolean;
  safeTemplate: string;
  t: ResultTranslate;
  zoom: number;
  onEdit: () => void;
  onOpenFullscreen: () => void;
  onOpenJobDescription: () => void;
  onOpenTemplatePicker: () => void;
  onZoom: (direction: 'in' | 'out') => void;
}

export function ResumePreviewToolbar({
  canChangeTemplate,
  canEdit,
  canOpenFullscreen,
  hasJobDescription,
  isPublicPaywallEdit,
  safeTemplate,
  t,
  zoom,
  onEdit,
  onOpenFullscreen,
  onOpenJobDescription,
  onOpenTemplatePicker,
  onZoom,
}: ResumePreviewToolbarProps) {
  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-t border-b border-border/50 bg-surface/40 px-2 py-1.5">
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={canChangeTemplate ? onOpenTemplatePicker : undefined}
          disabled={!canChangeTemplate}
          className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:cursor-default disabled:opacity-60"
          title={canChangeTemplate ? t('canvas.templateModalTitle') : undefined}
        >
          {t(`canvas.template_${safeTemplate}`)}
          {canChangeTemplate && (
            <ChevronDown className="h-3 w-3 opacity-50" />
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 flex-1 min-w-0">
        <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-background/60 px-1 py-0.5 shrink-0">
          <Button
            variant="ghost"
            size="icon-xs"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => onZoom('out')}
            disabled={zoom <= MIN_ZOOM}
            aria-label={t('canvas.zoomOut')}
          >
            <ZoomOut className="h-3 w-3" />
          </Button>
          <span className="min-w-[36px] select-none text-center text-[11px] font-bold tabular-nums text-muted-foreground">
            {zoom}%
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={() => onZoom('in')}
            disabled={zoom >= MAX_ZOOM}
            aria-label={t('canvas.zoomIn')}
          >
            <ZoomIn className="h-3 w-3" />
          </Button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {canOpenFullscreen && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenFullscreen}
              className="h-7 gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
              title={t('canvas.expandPreview')}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t('canvas.expand', { defaultValue: 'Expandir' })}</span>
            </Button>
          )}
          {hasJobDescription && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenJobDescription}
              className="h-7 gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
              title={t('canvas.jobUsedTooltip')}
            >
              <FileText className="h-3 w-3" />
              <span className="hidden xl:inline">{t('canvas.job')}</span>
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
              <span className="hidden xl:inline">{t('canvas.edit')}</span>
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
        </div>
      </div>
    </div>
  );
}
