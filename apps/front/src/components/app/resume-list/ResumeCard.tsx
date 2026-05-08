import { Resume } from '@/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Download,
  Ellipsis,
  FileText,
  Globe2,
  Pencil,
  RefreshCw,
  Trash2,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';

interface ResumeCardProps {
  resume: Resume;
  onView: (resume: Resume) => void;
  onEdit: (resume: Resume) => void;
  onDownload: (id: string) => void;
  onRegenerate: (resume: Resume) => void;
  onDelete: (resume: Resume) => void;
  isHighlighted?: boolean;
}

function getRelativeTime(date: string | number | Date) {
  try {
    const now = new Date();
    const past = new Date(date);
    const diff = now.getTime() - past.getTime();

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `ha ${days} ${days === 1 ? 'dia' : 'dias'}`;
    if (hours > 0) return `ha ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    if (minutes > 0) return `ha ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    return 'agora mesmo';
  } catch {
    return 'recentemente';
  }
}

export function ResumeCard({
  resume,
  onView,
  onEdit,
  onDownload,
  onRegenerate,
  onDelete,
  isHighlighted = false,
}: ResumeCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isExported = resume.pdfStatus === 'ready';
  const hasData = !!(resume.resumeData || resume.data);
  const statusLabel = isExported
    ? 'Exportado'
    : hasData
      ? 'Pronto para revisao'
      : 'Rascunho';

  const statusColors = {
    exported: 'bg-emerald-500/12 text-emerald-300',
    ready: 'bg-sky-500/12 text-sky-300',
    draft: 'bg-amber-500/12 text-amber-300',
  };

  const currentStatus = isExported ? 'exported' : hasData ? 'ready' : 'draft';
  const statusColor = statusColors[currentStatus];

  const jobTitleRaw =
    resume.jobTitle ||
    (((resume.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)
      ?.label as string) ||
    'Curriculo otimizado';

  let displayTitle = jobTitleRaw;
  let displayCompany = '';

  if (jobTitleRaw.includes('@')) {
    const [title, company] = jobTitleRaw.split('@').map((value) => value.trim());
    displayTitle = title;
    displayCompany = company;
  }

  const templateLabel = resume.pdfTemplate
    ? resume.pdfTemplate.charAt(0).toUpperCase() + resume.pdfTemplate.slice(1)
    : 'Padrao';
  const rawAtsScore = (resume.data?.atsScore as number | undefined) ?? (resume.resumeData?.atsScore as number | undefined);
  const atsScore = typeof rawAtsScore === 'number' && Number.isFinite(rawAtsScore) ? Math.round(rawAtsScore) : null;

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!isMenuOpen) return;
      if (cardRef.current?.contains(event.target as Node)) return;
      setIsMenuOpen(false);
    };

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onEscape);

    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onEscape);
    };
  }, [isMenuOpen]);

  return (
    <Card
      ref={cardRef}
      className={cn(
        'group relative flex h-full flex-col overflow-visible rounded-2xl border border-white/8 bg-card/80 shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-colors hover:border-white/16',
        isHighlighted && 'border-brand/55 ring-1 ring-brand/35'
      )}
    >
      {isHighlighted ? (
        <div className="absolute right-3 top-3 rounded-full bg-brand px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-foreground">
          Novo
        </div>
      ) : null}

      <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
        <div className="space-y-2">
          <Badge
            variant="outline"
            className={`border-none px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${statusColor}`}
          >
            {statusLabel}
          </Badge>
          <div className="font-mono text-xs tracking-tight text-muted-foreground">
            ATS {atsScore !== null ? `${atsScore}/100` : '--/100'}
          </div>
        </div>

        <div className="relative">
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn(
              'rounded-lg text-muted-foreground transition-opacity hover:text-foreground',
              isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            )}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
            aria-label="Abrir menu de acoes do curriculo"
          >
            <Ellipsis size={16} />
          </Button>
          {isMenuOpen ? (
            <div className="absolute right-0 z-10 mt-1 w-44 rounded-xl border border-white/10 bg-background/95 p-1.5 shadow-lg backdrop-blur">
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted/40"
                onClick={() => {
                  setIsMenuOpen(false);
                  onEdit(resume);
                }}
              >
                <Pencil size={14} />
                Editar
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted/40"
                onClick={() => {
                  setIsMenuOpen(false);
                  onDownload(resume.id);
                }}
                disabled={!isExported}
              >
                <Download size={14} />
                Exportar PDF
              </button>
              {hasData ? (
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-foreground transition-colors hover:bg-muted/40"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onRegenerate(resume);
                  }}
                >
                  <RefreshCw size={14} />
                  Nova versao
                </button>
              ) : null}
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-destructive transition-colors hover:bg-destructive/10"
                onClick={() => {
                  setIsMenuOpen(false);
                  onDelete(resume);
                }}
              >
                <Trash2 size={14} />
                Excluir
              </button>
            </div>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="flex-1 pb-3">
        <div className="space-y-4">
          <div>
            <h3 className="line-clamp-1 text-lg font-semibold leading-tight text-foreground">
              {displayTitle}
            </h3>
            {displayCompany ? (
              <p className="text-sm text-muted-foreground">
                {displayCompany}
              </p>
            ) : null}
          </div>

          <p className="line-clamp-2 min-h-10 text-xs leading-relaxed text-muted-foreground/85">
            {resume.jobDescription || 'Personalizado para os requisitos da vaga.'}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-muted/20 px-2.5 py-1">
              <Globe2 size={11} />
              {resume.targetLanguage?.toUpperCase() || 'PT'}
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-muted/20 px-2.5 py-1">
              <FileText size={11} />
              {templateLabel}
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t border-white/8 bg-transparent pt-3">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center text-[11px] text-muted-foreground">
            <Clock size={12} className="mr-1.5 opacity-70" />
            Atualizado {getRelativeTime(resume.updatedAt || resume.createdAt)}
          </div>
          <Button variant="outline" size="sm" className="rounded-lg" onClick={() => onView(resume)}>
            Abrir
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}