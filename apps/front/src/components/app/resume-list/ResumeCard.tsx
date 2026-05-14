import { Resume } from '@/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Download,
  Ellipsis,
  Pencil,
  RefreshCw,
  Trash2,
  Clock,
  BarChart3,
  TrendingUp,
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
  onViewAnalysis?: (resumeId: string) => void;
  hasAnalysis?: boolean;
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

    if (days > 0) return `há ${days} ${days === 1 ? 'dia' : 'dias'}`;
    if (hours > 0) return `há ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    if (minutes > 0) return `há ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    return 'agora mesmo';
  } catch {
    return 'recentemente';
  }
}

function getScoreColor(score: number) {
  if (score >= 75) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  if (score >= 50) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
  return 'text-red-400 bg-red-500/10 border-red-500/20';
}

function extractSkills(resume: Resume): string[] {
  const data = (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>;
  const skills = data.skills as Array<{ group?: string; items?: string[] }> | undefined;
  if (!Array.isArray(skills)) return [];

  const allItems: string[] = [];
  for (const group of skills) {
    if (Array.isArray(group.items)) {
      allItems.push(...group.items);
    }
  }
  return allItems.slice(0, 3);
}

export function ResumeCard({
  resume,
  onView,
  onEdit,
  onDownload,
  onRegenerate,
  onDelete,
  onViewAnalysis,
  hasAnalysis = true,
  isHighlighted = false,
}: ResumeCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const hasData = !!(resume.resumeData || resume.data);
  const openResume = () => onView(resume);

  const jobTitleRaw =
    resume.jobTitle ||
    (resume.data?.title as string | undefined) ||
    (resume.resumeData?.title as string | undefined) ||
    (((resume.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)
      ?.label as string) ||
    'Currículo otimizado';

  let displayTitle = jobTitleRaw;
  let displayCompany = '';

  if (jobTitleRaw.includes('@')) {
    const [title, company] = jobTitleRaw.split('@').map((value) => value.trim());
    displayTitle = title;
    displayCompany = company;
  }

  const templateLabel = resume.pdfTemplate
    ? resume.pdfTemplate.charAt(0).toUpperCase() + resume.pdfTemplate.slice(1)
    : 'Padrão';

  const skills = extractSkills(resume);
  const score = resume.alignmentScore;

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
        'group relative flex h-full cursor-pointer flex-col overflow-visible rounded-xl border border-border bg-surface/50 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/20 hover:bg-surface hover:shadow-lg hover:shadow-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30',
        isHighlighted && 'ring-1 ring-brand/20'
      )}
      role="button"
      tabIndex={0}
      aria-label={`Abrir currículo ${displayTitle}`}
      onClick={openResume}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openResume();
        }
      }}
    >
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        {/* ATS Score badge */}
        {score != null && score > 0 ? (
          <div className={cn(
            'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold',
            getScoreColor(score)
          )}>
            <TrendingUp size={11} />
            ATS {score}%
          </div>
        ) : (
          <div />
        )}

        {/* Menu */}
        <div className="relative">
          <Button
            variant="ghost"
            size="icon-sm"
            className="rounded-lg text-muted-foreground hover:text-foreground"
            onClick={(event) => {
              event.stopPropagation();
              setIsMenuOpen((prev) => !prev);
            }}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
          >
            <Ellipsis size={16} />
          </Button>
          {isMenuOpen ? (
            <div
              className="absolute right-0 z-10 mt-1 w-44 rounded-lg border border-border bg-elevated p-1 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-white/5"
                onClick={() => {
                  setIsMenuOpen(false);
                  onEdit(resume);
                }}
              >
                <Pencil size={14} className="opacity-60" />
                Editar
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-white/5"
                onClick={() => {
                  setIsMenuOpen(false);
                  onDownload(resume.id);
                }}
              >
                <Download size={14} className="opacity-60" />
                Baixar PDF
              </button>
              {hasData ? (
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-white/5"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onRegenerate(resume);
                  }}
                >
                  <RefreshCw size={14} className="opacity-60" />
                  Nova versão
                </button>
              ) : null}
              {hasAnalysis && onViewAnalysis ? (
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-white/5"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onViewAnalysis(resume.id);
                  }}
                >
                  <BarChart3 size={14} className="opacity-60" />
                  Ver análise
                </button>
              ) : null}
              <div className="my-1 h-px bg-border" />
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-destructive transition-colors hover:bg-destructive/10"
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
        <div className="space-y-2.5">
          {/* Title */}
          <div>
            <h3 className="line-clamp-1 text-base font-semibold leading-tight text-foreground transition-colors group-hover:text-brand">
              {displayTitle}
            </h3>
            {displayCompany ? (
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                {displayCompany}
              </p>
            ) : null}
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <p className="line-clamp-1 text-xs font-medium text-muted-foreground/80">
              {skills.join(' • ')}
            </p>
          )}

          {/* Job description excerpt */}
          <p className="line-clamp-2 min-h-8 text-[11px] leading-relaxed text-muted-foreground/70">
            {resume.jobDescription || 'Personalizado para os requisitos da vaga.'}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="rounded border border-border bg-white/[0.03] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60">
              {templateLabel}
            </span>
            <span className="rounded border border-border bg-white/[0.03] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-muted-foreground/60">
              {resume.targetLanguage?.toUpperCase() || 'PT'}
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/30 bg-transparent pt-3 pb-3">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center text-[10px] font-medium text-muted-foreground/60">
            <Clock size={12} className="mr-1.5 opacity-50" />
            {getRelativeTime(resume.updatedAt || resume.createdAt)}
          </div>
          <button
            type="button"
            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground/60 transition-colors hover:bg-white/5 hover:text-foreground"
            onClick={(event) => {
              event.stopPropagation();
              onDownload(resume.id);
            }}
            aria-label="Baixar PDF"
            title="Baixar PDF"
          >
            <Download size={14} />
          </button>
        </div>
      </CardFooter>
    </Card>
  );
}
