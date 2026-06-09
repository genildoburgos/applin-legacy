'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Loader2,
  AlertCircle,
  ZoomIn,
  ZoomOut,
  Pencil,
  ChevronDown,
  FileText,
} from 'lucide-react';
import { resumesService } from '@/services/resumes.service';
import { ALL_TEMPLATES } from './PaywallGuard';
import { TemplatePickerModal } from './TemplatePickerModal';
import EditResumeModal from './EditResumeModal';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

// Mapa de nomes legíveis para os templates
const TEMPLATE_LABELS: Record<string, string> = {
  harvard: 'Harvard',
  minimalist: 'Minimalista',
  professional: 'Profissional',
  linkedin: 'LinkedIn',
  modern: 'Moderno',
};

const IFRAME_BASE_WIDTH = 794; // ~A4 em 96dpi
const DEFAULT_ZOOM = 75;
const MIN_ZOOM = 50;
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
  /** Oculta o header de controles (usado no CanvasFlow público) */
  hideHeader?: boolean;
  /** @deprecated use hideHeader */
  hideEditOverlay?: boolean;
  isPublic?: boolean;
  publicEditToken?: string | null;
}

export default function ResumePreviewCanvas({
  resumeId,
  resumeData,
  selectedTemplate,
  jobDescription,
  onTemplateChange,
  onTemplateAttempt,
  onSaveEdit,
  hideHeader = false,
  isPublic = false,
  publicEditToken,
}: ResumePreviewCanvasProps) {
  const [previewHtml, setPreviewHtml] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [iframeHeight, setIframeHeight] = useState(1050);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);

  // Modais
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isJobDescModalOpen, setIsJobDescModalOpen] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const topScrollRef = useRef<HTMLDivElement | null>(null);
  const previewScrollRef = useRef<HTMLDivElement | null>(null);
  const isSyncingScroll = useRef(false);

  // Sincroniza scroll horizontal entre a barra do topo e a área de preview
  const handleTopScroll = useCallback(() => {
    if (isSyncingScroll.current) return;
    isSyncingScroll.current = true;
    if (topScrollRef.current && previewScrollRef.current) {
      previewScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    }
    isSyncingScroll.current = false;
  }, []);

  const handlePreviewScroll = useCallback(() => {
    if (isSyncingScroll.current) return;
    isSyncingScroll.current = true;
    if (topScrollRef.current && previewScrollRef.current) {
      topScrollRef.current.scrollLeft = previewScrollRef.current.scrollLeft;
    }
    isSyncingScroll.current = false;
  }, []);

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
    if (!resumeId || !resumeData) return;

    let cancelled = false;
    setIsPreviewLoading(true);
    setPreviewError(null);

    const timer = window.setTimeout(async () => {
      try {
        const payload = { templateId: safeTemplate, resumeData };
        const response = isPublic
          ? await resumesService.previewHtmlPublic(resumeId, payload, publicEditToken || undefined)
          : await resumesService.previewHtml(resumeId, payload);

        if (!cancelled) {
          // Em modo público (pré-pagamento), injeta CSS que bloqueia seleção de texto
          // para evitar cópia do conteúdo otimizado antes da compra.
          let html = response.html;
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
  }, [isPublic, resumeId, resumeData, safeTemplate, retryCount, publicEditToken]);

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

  // Ajusta altura do iframe ao conteúdo renderizado
  const handleIframeLoad = useCallback(() => {
    if (!iframeRef.current) return;
    try {
      const doc = iframeRef.current.contentDocument;
      if (!doc) return;

      // Em modo público, bloqueia copy/paste e menu de contexto dentro do iframe
      if (isPublic) {
        doc.addEventListener('copy', (e) => e.preventDefault());
        doc.addEventListener('cut', (e) => e.preventDefault());
        doc.addEventListener('contextmenu', (e) => e.preventDefault());
        doc.addEventListener('dragstart', (e) => e.preventDefault());
      }

      const updateHeight = () => {
        if (doc.body) {
          const totalHeight = doc.body.scrollHeight;
          if (totalHeight > 0) {
            setIframeHeight(totalHeight);
          }
        }
      };

      // Executa a primeira medição
      updateHeight();

      // Configura ResizeObserver para detectar mudanças dinâmicas (ex: fontes carregando)
      const target = doc.body;
      if (target && typeof window !== 'undefined' && 'ResizeObserver' in window) {
        const iframe = iframeRef.current as IframeWithResizeObserver | null;
        if (!iframe) return;
        if (iframe._resizeObserver) {
          iframe._resizeObserver.disconnect();
        }
        const observer = new ResizeObserver(() => {
          updateHeight();
        });
        observer.observe(target);
        iframe._resizeObserver = observer;
      }
    } catch (e) {
      console.error('Erro ao ajustar iframe:', e);
    }
  }, [isPublic]);

  const handleZoom = (dir: 'in' | 'out') => {
    if (dir === 'in') setZoom((p) => Math.min(p + ZOOM_STEP, MAX_ZOOM));
    else setZoom((p) => Math.max(p - ZOOM_STEP, MIN_ZOOM));
  };

  const handleTemplateSelect = async (template: string) => {
    if (onTemplateAttempt) {
      const allowed = await onTemplateAttempt(template);
      if (!allowed) return;
    }
    onTemplateChange?.(template);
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
  const scaledHeight = iframeHeight * scale;

  return (
    <>
      {/* Container único — sem camadas duplas */}
      <div className="flex max-h-[calc(100vh-8rem)] flex-col overflow-hidden rounded-xl border border-border/60 bg-white shadow-md">
        {/* ── Header de controles ── */}
        {!hideHeader && (
          <div className="sticky top-0 z-20 flex items-center justify-between gap-2 border-t border-b border-border/50 bg-surface/40 px-3 py-2">
            {/* Esquerda: template badge/dropdown */}
            <button
              type="button"
              onClick={() => onTemplateChange && setTemplatePickerOpen(true)}
              disabled={!onTemplateChange}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground disabled:cursor-default disabled:opacity-60"
              title={onTemplateChange ? 'Trocar template' : undefined}
            >
              <span className="hidden sm:inline text-[10px] font-medium uppercase tracking-wider opacity-60 mr-0.5">
                Template:
              </span>
              {TEMPLATE_LABELS[safeTemplate] ?? safeTemplate}
              {onTemplateChange && (
                <ChevronDown className="h-3 w-3 opacity-50" />
              )}
            </button>

            {/* Centro: controles de zoom */}
            <div className="flex items-center gap-0.5 rounded-lg border border-border/50 bg-background/60 px-1 py-0.5">
              <Button
                variant="ghost"
                size="icon-xs"
                className="h-6 w-6 text-muted-foreground hover:text-foreground"
                onClick={() => handleZoom('out')}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Diminuir zoom"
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
                aria-label="Aumentar zoom"
              >
                <ZoomIn className="h-3 w-3" />
              </Button>
            </div>

            {/* Direita: ações */}
            <div className="flex items-center gap-2">
              {jobDescription && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsJobDescModalOpen(true)}
                  className="h-7 gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                >
                  <FileText className="h-3 w-3" />
                  <span className="hidden sm:inline">Ver vaga usada</span>
                </Button>
              )}
              {onSaveEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditModalOpen(true)}
                  className="h-7 gap-1.5 rounded-lg border-border/70 px-2.5 text-xs font-semibold text-foreground hover:border-brand/50 hover:text-brand"
                >
                  <Pencil className="h-3 w-3" />
                  <span className="hidden sm:inline">Editar</span>
                </Button>
              )}
            </div>
          </div>
        )}

        {/* ── Área de scroll do preview ── */}
        <div
          ref={previewScrollRef}
          className="relative w-full flex-1 overflow-auto scrollbar-subtle bg-slate-50"
        >
          {/* Overlay de loading */}
          {isPreviewLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
              <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
              <span className="mt-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Renderizando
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
          ) : previewHtml ? (
            /* Wrapper que aplica o zoom via transform scale */
            <div
              className="mx-auto py-6"
              style={{
                width: `${scaledWidth}px`,
                height: `${scaledHeight}px`,
                overflow: 'hidden',
                boxSizing: 'content-box',
              }}
            >
              <div
                style={{
                  width: `${IFRAME_BASE_WIDTH}px`,
                  height: `${iframeHeight}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }}
              >
                <iframe
                  ref={iframeRef}
                  title="Resume Preview"
                  srcDoc={previewHtml}
                  onLoad={handleIframeLoad}
                  className="border-none bg-white"
                  style={{
                    width: `${IFRAME_BASE_WIDTH}px`,
                    height: `${iframeHeight}px`,
                  }}
                  sandbox="allow-same-origin"
                />
              </div>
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
          title="Editar Currículo"
          saveLabel="Salvar e Fechar"
          footerHint="As alterações serão refletidas no preview após salvar."
        />
      )}

      {/* Modal de Vaga */}
      <Dialog open={isJobDescModalOpen} onOpenChange={setIsJobDescModalOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-brand" />
              Contexto da vaga
            </DialogTitle>
            <DialogDescription>
              Esta foi a descrição da vaga usada para otimizar seu currículo.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 p-4 rounded-xl bg-muted/30 border border-border/50 text-sm whitespace-pre-wrap text-foreground/90">
            {jobDescription}
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => setIsJobDescModalOpen(false)} variant="outline">
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
