'use client';

import { useEffect, useState, useCallback, useRef, SyntheticEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Loader2,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Pencil,
  ChevronDown,
  FileText,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { resumesService } from '@/services/resumes.service';
import { ALL_TEMPLATES } from './PaywallGuard';
import { TemplatePickerModal } from './TemplatePickerModal';
import EditResumeModal from './EditResumeModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DEFAULT_PUBLIC_RESUME_ACCESS, type ResumeAccess } from '@/lib/resumeAccess';
import SkeletonPreview from '@/components/canvas/SkeletonPreview';

const IFRAME_BASE_WIDTH = 794; // ~A4 em 96dpi
const A4_PAGE_HEIGHT = 1123; // ~A4 altura em 96dpi
const DEFAULT_ZOOM = 55;
const FULLSCREEN_DEFAULT_ZOOM = 90;
const MIN_ZOOM = 35;
const MAX_ZOOM = 125;
const ZOOM_STEP = 10;

interface IframeWithResizeObserver extends HTMLIFrameElement {
  _resizeObserver?: ResizeObserver;
}

interface ResumePreviewCanvasProps {
  resumeId: string | null;
  resumeData: Record<string, unknown> | null;
  selectedTemplate: string;
  jobDescription?: string | null;
  /** Callback quando o usuário troca de template pelo header */
  onTemplateChange?: (template: string) => void;
  /** Guard de paywall ao tentar trocar template */
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  /** Quando fornecido, exibe botão "Editar" que abre o EditResumeModal */
  onSaveEdit?: (data: Record<string, unknown>) => Promise<void> | void;
  /** Triggered when the lock overlay or download buttons are clicked */
  onDownloadClick?: () => void;
  /** Oculta o header de controles (usado no CanvasFlow público) */
  hideHeader?: boolean;
  /** @deprecated use hideHeader */
  hideEditOverlay?: boolean;
  isPublic?: boolean;
  publicEditToken?: string | null;
  access?: ResumeAccess;
  completePriceLabel?: string;
  onLockedFeatureClick?: (origin: string) => void;
  onBasicSave?: () => void;
  onEditorOpen?: () => void;
  originalData?: Record<string, unknown> | null;
  originalFile?: File | null;
  originalRawText?: string;
}

export default function ResumePreviewCanvas({
  resumeId,
  resumeData,
  selectedTemplate,
  jobDescription,
  onTemplateChange,
  onTemplateAttempt,
  onSaveEdit,
  onDownloadClick,
  hideHeader = false,
  isPublic = false,
  publicEditToken,
  access = DEFAULT_PUBLIC_RESUME_ACCESS,
  completePriceLabel,
  onLockedFeatureClick,
  onBasicSave,
  onEditorOpen,
  originalData,
  originalFile,
  originalRawText = '',
}: ResumePreviewCanvasProps) {
  const { t } = useTranslation();
  const [previewHtml, setPreviewHtml] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [iframeHeight, setIframeHeight] = useState(1050);
  const [pageCount, setPageCount] = useState(1);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [previewMode, setPreviewMode] = useState<'optimized' | 'original'>('optimized');

  // Set responsive initial zoom based on screen width to optimize readability and perceived value
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 640) {
        setZoom(40);
      } else if (window.innerWidth >= 1280) {
        setZoom(65);
      } else if (window.innerWidth >= 1024) {
        setZoom(60);
      }
    }
  }, []);

  // Estado do modal fullscreen
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [fullscreenZoom, setFullscreenZoom] = useState(FULLSCREEN_DEFAULT_ZOOM);
  const fullscreenIframeRef = useRef<HTMLIFrameElement | null>(null);
  const [fullscreenIframeHeight, setFullscreenIframeHeight] = useState(1050);

  // Modais
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isJobDescModalOpen, setIsJobDescModalOpen] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);



  // Garante template válido
  const safeTemplate = ALL_TEMPLATES.includes(
    selectedTemplate as (typeof ALL_TEMPLATES)[number],
  )
    ? selectedTemplate
    : 'harvard';

  // Corrige template inválido na montagem
  useEffect(() => {
    if (onTemplateChange && selectedTemplate !== safeTemplate) {
      onTemplateChange(safeTemplate);
    }
  }, [onTemplateChange, safeTemplate, selectedTemplate]);

  // Busca HTML do preview
  useEffect(() => {
    const activeResumeData = previewMode === 'original' && originalData ? originalData : resumeData;
    if (!resumeId || !activeResumeData) return;

    let cancelled = false;
    setIsPreviewLoading(true);
    setPreviewError(null);

    const timer = window.setTimeout(async () => {
      try {
        const payload = { templateId: safeTemplate, resumeData: activeResumeData };
        const response = isPublic
          ? await resumesService.previewHtmlPublic(resumeId, payload, publicEditToken || undefined)
          : await resumesService.previewHtml(resumeId, payload);

        if (!cancelled) {
          // Em modo público (pré-pagamento), injeta CSS que bloqueia seleção de texto
          // para evitar cópia do conteúdo otimizado antes da compra.
          let html = response.html;

          // Remove o background cinza e padding do @media screen que os templates
          // aplicam ao body — no iframe de preview o container externo já cuida do framing.
          const previewOverrideStyles = `<style>@media screen{body{background:#fff!important;padding:0!important;margin:0!important}.resume-root,.page-shell{max-width:100%!important;margin:0!important;box-shadow:none!important}}</style>`;
          if (html.includes('</head>')) {
            html = html.replace('</head>', `${previewOverrideStyles}</head>`);
          } else {
            html = previewOverrideStyles + html;
          }

          if (isPublic) {
            const antiCopyStyles = `<style>*{-webkit-user-select:none!important;-moz-user-select:none!important;-ms-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;}</style>`;
            // Injeta antes do </head> se existir, senão no início
            if (html.includes('</head>')) {
              html = html.replace('</head>', `${antiCopyStyles}</head>`);
            } else {
              html = antiCopyStyles + html;
            }
          }
          setPreviewHtml(html);
        }
      } catch (error) {
        if (!cancelled)
          setPreviewError(
            error instanceof Error
              ? error.message
              : 'Falha ao renderizar preview.',
          );
      } finally {
        if (!cancelled) setIsPreviewLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isPublic, resumeId, resumeData, originalData, previewMode, safeTemplate, retryCount, publicEditToken]);

  // Garante a desmontagem correta do ResizeObserver
  useEffect(() => {
    const iframe = iframeRef.current as IframeWithResizeObserver | null;
    return () => {
      if (iframe?._resizeObserver) {
        iframe._resizeObserver.disconnect();
        delete iframe._resizeObserver;
      }
    };
  }, []);

  // Ajusta altura do iframe ao conteúdo renderizado e aplica quebras de página
  const handleIframeLoad = useCallback((pageIndex: number, e: SyntheticEvent<HTMLIFrameElement>) => {
    const iframe = e.currentTarget;
    try {
      const doc = iframe.contentDocument;
      if (!doc) return;

      // Em modo público, bloqueia copy/paste e menu de contexto dentro do iframe
      if (isPublic) {
        doc.addEventListener('copy', (e) => e.preventDefault());
        doc.addEventListener('cut', (e) => e.preventDefault());
        doc.addEventListener('contextmenu', (e) => e.preventDefault());
        doc.addEventListener('dragstart', (e) => e.preventDefault());
      }

      const updateHeightAndPagination = () => {
        if (!doc.body) return;

        // 1. Remove os spacers existentes para realizar medições limpas
        const existingSpacers = doc.querySelectorAll('.preview-page-spacer');
        existingSpacers.forEach((el) => el.remove());

        const PAGE_MARGIN_TOP = 32; // ~8.5mm em pixels
        const PAGE_MARGIN_BOTTOM = 32; // ~8.5mm em pixels

        // 2. Encontra elementos que não devem ser quebrados no meio
        const targets = Array.from(doc.querySelectorAll('.avoid-break'));
        
        for (let i = 0; i < targets.length; i++) {
          const el = targets[i] as HTMLElement;
          
          const rect = el.getBoundingClientRect();
          const scrollTop = doc.documentElement.scrollTop || doc.body.scrollTop;
          const yTop = rect.top + scrollTop;
          const yBottom = rect.bottom + scrollTop;
          
          const elPageIndex = Math.floor(yTop / A4_PAGE_HEIGHT);
          const pageBoundary = (elPageIndex + 1) * A4_PAGE_HEIGHT;
          
          // Se o elemento cruza o limite da margem inferior da página
          if (yBottom > pageBoundary - PAGE_MARGIN_BOTTOM) {
            let elementToPush = el;
            
            // Se for um item de experiência/educação/projeto (.entry) e for o primeiro
            // item daquela seção, empurra a seção inteira para o cabeçalho não ficar órfão.
            const sectionBlock = el.closest('.section-block');
            if (sectionBlock) {
              const firstEntry = sectionBlock.querySelector('.entry.avoid-break');
              if (firstEntry === el) {
                elementToPush = sectionBlock as HTMLElement;
              }
            }
            
            const pushRect = elementToPush.getBoundingClientRect();
            const pushYTop = pushRect.top + scrollTop;
            
            const pushPageIndex = Math.floor(pushYTop / A4_PAGE_HEIGHT);
            const pushPageBoundary = (pushPageIndex + 1) * A4_PAGE_HEIGHT;
            
            const spacerHeight = (pushPageBoundary + PAGE_MARGIN_TOP) - pushYTop;
            
            if (spacerHeight > 0 && spacerHeight < A4_PAGE_HEIGHT) {
              const spacer = doc.createElement('div');
              spacer.className = 'preview-page-spacer';
              spacer.style.height = `${spacerHeight}px`;
              spacer.style.width = '100%';
              spacer.style.clear = 'both';
              
              elementToPush.parentNode?.insertBefore(spacer, elementToPush);
            }
          }
        }

        // 3. Mede a altura final e atualiza o estado apenas para o primeiro iframe (página 0)
        if (pageIndex === 0) {
          const scrollHeight = doc.body.scrollHeight;
          if (scrollHeight > 0) {
            setIframeHeight(scrollHeight);
            const pages = Math.max(Math.ceil((scrollHeight - 10) / A4_PAGE_HEIGHT), 1);
            setPageCount(pages);
          }
        }
      };

      // Executa a primeira paginação
      updateHeightAndPagination();

      // Configura ResizeObserver para detectar mudanças dinâmicas (ex: fontes carregando)
      const target = doc.body;
      if (target && typeof window !== 'undefined' && 'ResizeObserver' in window) {
        const customIframe = iframe as IframeWithResizeObserver;
        if (customIframe._resizeObserver) {
          customIframe._resizeObserver.disconnect();
        }
        const observer = new ResizeObserver(() => {
          observer.disconnect();
          updateHeightAndPagination();
          observer.observe(target);
        });
        observer.observe(target);
        customIframe._resizeObserver = observer;
      }
    } catch (e) {
      console.error('Erro ao ajustar iframe:', e);
    }
  }, [isPublic]);

  const handleZoom = (dir: 'in' | 'out') => {
    if (dir === 'in') setZoom((p) => Math.min(p + ZOOM_STEP, MAX_ZOOM));
    else setZoom((p) => Math.max(p - ZOOM_STEP, MIN_ZOOM));
  };

  const handleFullscreenZoom = (dir: 'in' | 'out') => {
    if (dir === 'in') setFullscreenZoom((p) => Math.min(p + ZOOM_STEP, MAX_ZOOM));
    else setFullscreenZoom((p) => Math.max(p - ZOOM_STEP, MIN_ZOOM));
  };

  // Ajusta altura do iframe fullscreen ao conteúdo
  const handleFullscreenIframeLoad = useCallback((pageIndex: number, e: SyntheticEvent<HTMLIFrameElement>) => {
    const iframe = e.currentTarget;
    try {
      const doc = iframe.contentDocument;
      if (!doc) return;
      if (isPublic) {
        doc.addEventListener('copy', (e) => e.preventDefault());
        doc.addEventListener('cut', (e) => e.preventDefault());
        doc.addEventListener('contextmenu', (e) => e.preventDefault());
        doc.addEventListener('dragstart', (e) => e.preventDefault());
      }
      
      const updateHeightAndPagination = () => {
        if (!doc.body) return;

        // 1. Remove os spacers existentes para realizar medições limpas
        const existingSpacers = doc.querySelectorAll('.preview-page-spacer');
        existingSpacers.forEach((el) => el.remove());

        const PAGE_MARGIN_TOP = 32; // ~8.5mm em pixels
        const PAGE_MARGIN_BOTTOM = 32; // ~8.5mm em pixels

        // 2. Encontra elementos que não devem ser quebrados no meio
        const targets = Array.from(doc.querySelectorAll('.avoid-break'));
        
        for (let i = 0; i < targets.length; i++) {
          const el = targets[i] as HTMLElement;
          
          const rect = el.getBoundingClientRect();
          const scrollTop = doc.documentElement.scrollTop || doc.body.scrollTop;
          const yTop = rect.top + scrollTop;
          const yBottom = rect.bottom + scrollTop;
          
          const elPageIndex = Math.floor(yTop / A4_PAGE_HEIGHT);
          const pageBoundary = (elPageIndex + 1) * A4_PAGE_HEIGHT;
          
          if (yBottom > pageBoundary - PAGE_MARGIN_BOTTOM) {
            let elementToPush = el;
            
            const sectionBlock = el.closest('.section-block');
            if (sectionBlock) {
              const firstEntry = sectionBlock.querySelector('.entry.avoid-break');
              if (firstEntry === el) {
                elementToPush = sectionBlock as HTMLElement;
              }
            }
            
            const pushRect = elementToPush.getBoundingClientRect();
            const pushYTop = pushRect.top + scrollTop;
            
            const pushPageIndex = Math.floor(pushYTop / A4_PAGE_HEIGHT);
            const pushPageBoundary = (pushPageIndex + 1) * A4_PAGE_HEIGHT;
            
            const spacerHeight = (pushPageBoundary + PAGE_MARGIN_TOP) - pushYTop;
            
            if (spacerHeight > 0 && spacerHeight < A4_PAGE_HEIGHT) {
              const spacer = doc.createElement('div');
              spacer.className = 'preview-page-spacer';
              spacer.style.height = `${spacerHeight}px`;
              spacer.style.width = '100%';
              spacer.style.clear = 'both';
              
              elementToPush.parentNode?.insertBefore(spacer, elementToPush);
            }
          }
        }

        // 3. Mede a altura final
        if (pageIndex === 0) {
          const scrollHeight = doc.body.scrollHeight;
          if (scrollHeight > 0) {
            setFullscreenIframeHeight(scrollHeight);
          }
        }
      };

      updateHeightAndPagination();

      const target = doc.body;
      if (target && typeof window !== 'undefined' && 'ResizeObserver' in window) {
        const customIframe = iframe as IframeWithResizeObserver;
        if (customIframe._resizeObserver) {
          customIframe._resizeObserver.disconnect();
        }
        const observer = new ResizeObserver(() => {
          observer.disconnect();
          updateHeightAndPagination();
          observer.observe(target);
        });
        observer.observe(target);
        customIframe._resizeObserver = observer;
      }
    } catch (e) {
      console.error('Erro ao ajustar iframe fullscreen:', e);
    }
  }, [isPublic]);

  const handleTemplateSelect = async (template: string) => {
    if (onTemplateAttempt) {
      const allowed = await onTemplateAttempt(template);
      if (!allowed) return;
    }
    onTemplateChange?.(template);
  };

  const openEditor = () => {
    onEditorOpen?.();
    setEditModalOpen(true);
  };

  // Estado de loading inicial (sem dados)
  if (!resumeData) {
    return (
      <section className="flex h-[600px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
        <Loader2 className="mb-4 h-8 w-8 animate-spin text-brand" />
        <p className="text-sm text-muted-foreground">
          Aguardando geração do currículo...
        </p>
      </section>
    );
  }

  const scale = zoom / 100;
  const scaledWidth = IFRAME_BASE_WIDTH * scale;

  return (
    <>
      {/* Container único — sem camadas duplas */}
      <div className="flex flex-col rounded-xl border border-border/60 bg-white shadow-md overflow-hidden">
        {/* ── Header de controles ── */}
        {!hideHeader && (
          <div className="sticky top-0 z-20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 border-t border-b border-border/50 bg-surface/40 px-3 py-2">
            {/* Esquerda: template badge/dropdown e toggle de versão */}
            <div className="flex items-center justify-between sm:justify-start gap-3 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onTemplateChange && setTemplatePickerOpen(true)}
                disabled={!onTemplateChange || previewMode === 'original'}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:cursor-default disabled:opacity-60"
                title={onTemplateChange ? t('canvas.templateModalTitle') : undefined}
              >
                {t(`canvas.template_${safeTemplate}`)}
                {onTemplateChange && previewMode !== 'original' && (
                  <ChevronDown className="h-3 w-3 opacity-50" />
                )}
              </button>

              {originalData && (
                <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-background/60 p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('optimized')}
                    className={`rounded-[5px] px-2 py-0.5 text-[10px] font-bold transition-all ${
                      previewMode === 'optimized'
                        ? 'bg-brand text-zinc-900 shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Otimizado
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('original')}
                    className={`rounded-[5px] px-2 py-0.5 text-[10px] font-bold transition-all ${
                      previewMode === 'original'
                        ? 'bg-brand text-zinc-900 shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Original
                  </button>
                </div>
              )}
            </div>

            {/* Direita: agrupa Zoom e Ações com melhor responsividade */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
              {/* Controles de zoom */}
              {previewMode !== 'original' ? (
                <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-background/60 px-1 py-0.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="h-6 w-6 text-muted-foreground hover:text-foreground"
                    onClick={() => handleZoom('out')}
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
                    onClick={() => handleZoom('in')}
                    disabled={zoom >= MAX_ZOOM}
                    aria-label={t('canvas.zoomIn')}
                  >
                    <ZoomIn className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <div aria-hidden="true" className="w-1 sm:hidden" />
              )}

              {/* Ações */}
              <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
                {previewHtml && previewMode !== 'original' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFullscreenZoom(FULLSCREEN_DEFAULT_ZOOM);
                      setIsFullscreenOpen(true);
                    }}
                    className="h-7 gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                    title={t('canvas.expandPreview')}
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span className="hidden xl:inline">{t('canvas.expand', 'Expandir')}</span>
                  </Button>
                )}
                {jobDescription && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsJobDescModalOpen(true)}
                    className="h-7 gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                    title={t('canvas.jobUsedTooltip')}
                  >
                    <FileText className="h-3 w-3" />
                    <span className="hidden xl:inline">{t('canvas.job')}</span>
                  </Button>
                )}
                {onSaveEdit && !onDownloadClick && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={openEditor}
                    className="h-7 gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    <Pencil className="h-3 w-3" />
                    <span className="hidden xl:inline">{t('canvas.edit')}</span>
                  </Button>
                )}
                {onDownloadClick && onSaveEdit && (
                  <Button
                    variant="brand"
                    size="sm"
                    onClick={openEditor}
                    className="h-7 gap-1.5 rounded-lg px-3 text-xs font-bold shadow-sm shadow-brand/20 hover:shadow-brand/40 transition-all"
                  >
                    <Pencil className="h-3 w-3" />
                    <span className="hidden xl:inline">{t('canvas.edit')}</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Área do preview ── */}
        <div
          ref={previewScrollRef}
          className="relative w-full overflow-x-auto bg-slate-50 py-3 lg:py-6"
        >
          {/* Overlay de loading */}
          {isPreviewLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
              <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
              <span className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {t('canvas.rendering')}
              </span>
            </div>
          )}

          {/* Conteúdo */}
          {previewError ? (
            <div className="flex h-[500px] flex-col items-center justify-center p-8 text-center text-red-500">
              <AlertCircle className="mb-2 h-10 w-10" />
              <p className="text-sm font-medium">{previewError}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRetryCount((c) => c + 1)}
                className="mt-4"
              >
                Tentar Novamente
              </Button>
            </div>
          ) : previewMode === 'original' && (originalFile || originalRawText.trim()) ? (
            <div className="flex justify-center items-start py-4 px-4 max-w-[500px] mx-auto w-full select-none">
              <SkeletonPreview
                file={originalFile}
                rawText={originalRawText}
                hasResume={true}
                className="flex flex-col w-full animate-in fade-in duration-300"
              />
            </div>
          ) : previewHtml ? (
            /* Renderiza cada página A4 como uma "folha" separada com gap entre elas */
            <div className="flex flex-col items-center gap-6">
              {Array.from({ length: pageCount }, (_, pageIndex) => {
                // Todas as páginas têm altura fixa A4 para simular folhas reais
                const scaledPageHeight = A4_PAGE_HEIGHT * scale;

                const showOverlay = !!(onSaveEdit || onDownloadClick);

                return (
                  <div
                    key={pageIndex}
                    className="group/page relative mx-auto bg-white rounded-sm"
                    style={{
                      width: `${scaledWidth}px`,
                      height: `${scaledPageHeight}px`,
                      overflow: 'hidden',
                      boxSizing: 'content-box',
                      boxShadow: '0 4px 16px 0 rgba(0,0,0,0.10)',
                      border: '1px solid rgba(148,163,184,0.30)',
                      transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 8px 32px 0 rgba(var(--brand-rgb,180,140,60),0.18), 0 2px 8px 0 rgba(0,0,0,0.08)';
                      e.currentTarget.style.borderColor = 'rgba(var(--brand-rgb,180,140,60),0.35)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 16px 0 rgba(0,0,0,0.10)';
                      e.currentTarget.style.borderColor = 'rgba(148,163,184,0.30)';
                    }}
                  >
                    {/* Conteúdo do iframe */}
                    <div
                      style={{
                        width: `${IFRAME_BASE_WIDTH}px`,
                        height: `${A4_PAGE_HEIGHT}px`,
                        transform: `scale(${scale})`,
                        transformOrigin: 'top left',
                        overflow: 'hidden',
                      }}
                    >
                      {/* Desloca o iframe para cima para mostrar a fatia correta */}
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
                          onLoad={(e) => handleIframeLoad(pageIndex, e)}
                          className="border-none bg-white pointer-events-none"
                          style={{
                            width: `${IFRAME_BASE_WIDTH}px`,
                            height: `${iframeHeight}px`,
                          }}
                          sandbox="allow-same-origin"
                        />
                      </div>
                    </div>

                    {/* Overlay de hover — aparece suavemente ao passar o mouse */}
                    {showOverlay && (
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 opacity-0 transition-opacity duration-200 group-hover/page:opacity-100 group-hover/page:pointer-events-auto">
                        {/* Fundo desfocado sutil */}
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px]" />

                        {/* Botões sobre o overlay */}
                        <div className="relative z-10 flex flex-col items-center gap-2 px-4 w-full max-w-[220px]">
                          {onDownloadClick && (
                            <button
                              type="button"
                              onClick={onDownloadClick}
                              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-bold text-brand-foreground shadow-lg shadow-brand/30 transition-transform hover:scale-[1.03] active:scale-[0.98] text-center leading-tight"
                            >
                              <FileText className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                {completePriceLabel
                                  ? `Baixar — ${completePriceLabel}`
                                  : t('canvas.downloadResume', { defaultValue: 'Baixar currículo' })}
                              </span>
                            </button>
                          )}
                          {onSaveEdit && (
                            <button
                              type="button"
                              onClick={openEditor}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-background/80 border border-border/60 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:bg-muted"
                            >
                              <Pencil className="h-3.5 w-3.5 shrink-0" />
                              {t('canvas.edit')}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {/* Indicador de páginas */}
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
      </div>

      {/* Modal de troca de template */}
      {onTemplateChange && (
        <TemplatePickerModal
          open={templatePickerOpen}
          onOpenChange={setTemplatePickerOpen}
          selectedTemplate={safeTemplate}
          onSelect={(t) => void handleTemplateSelect(t)}
          canChangeTemplate={access.canChangeTemplate}
        />
      )}

      {/* Modal de edição */}
      {onSaveEdit && (
        <EditResumeModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          initialData={resumeData}
          onSave={async (data) => {
            await onSaveEdit(data);
          }}
          access={access}
          completePriceLabel={completePriceLabel}
          onLockedFeatureClick={onLockedFeatureClick}
          onBasicSave={onBasicSave}
          title={t('canvas.editResumeTitle')}
          saveLabel={t('canvas.saveAndClose')}
          footerHint={t('canvas.saveHint')}
        />
      )}

      {/* Modal de Vaga */}
      <Dialog open={isJobDescModalOpen} onOpenChange={setIsJobDescModalOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {t('canvas.jobOptimized')}
            </DialogTitle>
            <DialogDescription>
              {t('canvas.jobUsedDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 p-4 rounded-xl bg-muted/30 border border-border/50 text-sm whitespace-pre-wrap text-foreground/90">
            {jobDescription}
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => setIsJobDescModalOpen(false)} variant="outline">
              {t('canvas.close')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Modal Fullscreen de Preview ── */}
      <Dialog open={isFullscreenOpen} onOpenChange={setIsFullscreenOpen}>
        <DialogContent className="max-w-5xl w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] md:w-full h-[90vh] sm:h-[92vh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl" showCloseButton={false}>
          {/* Header do fullscreen */}
          <div className="flex items-center justify-between gap-3 border-b border-border/50 bg-surface/60 backdrop-blur-sm px-4 py-2.5 shrink-0">
            {/* Esquerda: template e toggle de versão */}
            <div className="flex items-center justify-between sm:justify-start gap-3 shrink-0 w-full sm:w-auto">
              {onTemplateChange ? (
                <button
                  type="button"
                  onClick={() => setTemplatePickerOpen(true)}
                  disabled={previewMode === 'original'}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:cursor-default disabled:opacity-60"
                >
                  {t(`canvas.template_${safeTemplate}`)}
                  {previewMode !== 'original' && <ChevronDown className="h-3 w-3 opacity-50" />}
                </button>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-muted-foreground">
                  {t(`canvas.template_${safeTemplate}`)}
                </div>
              )}

              {originalData && (
                <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-background/60 p-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('optimized')}
                    className={`rounded-[5px] px-2 py-0.5 text-[10px] font-bold transition-all ${
                      previewMode === 'optimized'
                        ? 'bg-brand text-zinc-900 shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Otimizado
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('original')}
                    className={`rounded-[5px] px-2 py-0.5 text-[10px] font-bold transition-all ${
                      previewMode === 'original'
                        ? 'bg-brand text-zinc-900 shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Original
                  </button>
                </div>
              )}
            </div>

            {/* Centro & Direita agrupados para melhor distribuição mobile */}
            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
              {/* Centro: zoom + título */}
              <div className="flex items-center gap-3">
                <DialogTitle className="text-sm font-semibold text-foreground hidden md:block">
                  {t('canvas.previewResume')}
                </DialogTitle>
                {previewMode !== 'original' && (
                  <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-background/60 px-1 py-0.5">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="h-6 w-6 text-muted-foreground hover:text-foreground"
                      onClick={() => handleFullscreenZoom('out')}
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
                      onClick={() => handleFullscreenZoom('in')}
                      disabled={fullscreenZoom >= MAX_ZOOM}
                      aria-label={t('canvas.zoomIn')}
                    >
                      <ZoomIn className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Direita: ações */}
              <div className="flex items-center gap-2">
                {jobDescription && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsFullscreenOpen(false);
                      setIsJobDescModalOpen(true);
                    }}
                    className="h-7 gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    <FileText className="h-3 w-3" />
                    <span className="hidden sm:inline">{t('canvas.job')}</span>
                  </Button>
                )}
                {onSaveEdit && !onDownloadClick && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsFullscreenOpen(false);
                      openEditor();
                    }}
                    className="h-7 gap-1.5 rounded-lg px-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    <Pencil className="h-3 w-3" />
                    <span className="hidden sm:inline">{t('canvas.edit')}</span>
                  </Button>
                )}
                {onDownloadClick && onSaveEdit && (
                  <Button
                    variant="brand"
                    size="sm"
                    onClick={() => {
                      setIsFullscreenOpen(false);
                      openEditor();
                    }}
                    className="h-7 gap-1.5 rounded-lg px-3 text-xs font-bold shadow-sm shadow-brand/20 hover:shadow-brand/40 transition-all"
                  >
                    <Pencil className="h-3 w-3" />
                    <span className="hidden sm:inline">{t('canvas.edit')}</span>
                  </Button>
                )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullscreenOpen(false)}
                className="h-7 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                aria-label={t('canvas.closeExpandedPreview')}
              >
                <Minimize2 className="h-3 w-3" />
                <span className="hidden sm:inline">{t('canvas.close')}</span>
              </Button>
            </div>
          </div>
        </div>

          {/* Área de scroll do preview fullscreen */}
          <DialogDescription className="sr-only">
            {t('canvas.fullscreenPreviewDesc')}
          </DialogDescription>
          <div className="flex-1 overflow-auto bg-slate-50 py-6">
            {previewMode === 'original' && (originalFile || originalRawText.trim()) ? (
              <div className="flex justify-center items-start py-4 px-4 max-w-[500px] mx-auto w-full select-none">
                <SkeletonPreview
                  file={originalFile}
                  rawText={originalRawText}
                  hasResume={true}
                  className="flex flex-col w-full animate-in fade-in duration-300"
                />
              </div>
            ) : previewHtml && (() => {
              const fsScale = fullscreenZoom / 100;
              const fsScaledWidth = IFRAME_BASE_WIDTH * fsScale;
              const fsPageCount = Math.max(Math.ceil((fullscreenIframeHeight - 10) / A4_PAGE_HEIGHT), 1);
              return (
                <div className="flex flex-col items-center gap-6">
                  {Array.from({ length: fsPageCount }, (_, pageIndex) => {
                    // Todas as páginas têm altura fixa A4
                    const fsScaledPageHeight = A4_PAGE_HEIGHT * fsScale;

                    return (
                      <div
                        key={pageIndex}
                        className="mx-auto bg-white shadow-xl border border-slate-200/50 rounded-sm"
                        style={{
                          width: `${fsScaledWidth}px`,
                          height: `${fsScaledPageHeight}px`,
                          overflow: 'hidden',
                          boxSizing: 'content-box',
                        }}
                      >
                        <div
                          style={{
                            width: `${IFRAME_BASE_WIDTH}px`,
                            height: `${A4_PAGE_HEIGHT}px`,
                            transform: `scale(${fsScale})`,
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
                              onLoad={(e) => handleFullscreenIframeLoad(pageIndex, e)}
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
                  {fsPageCount > 1 && (
                    <div className="flex items-center justify-center gap-1.5 pb-2">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground/60" />
                      <span className="text-[11px] font-medium text-muted-foreground/70">
                        {t('canvas.pages', { count: fsPageCount })}
                      </span>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
