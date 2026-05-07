import { Resume } from '@/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Download,
  Eye,
  FileText,
  Files,
  Globe2,
  Pencil,
  RefreshCw,
  Trash2,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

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
  const isExported = resume.pdfStatus === 'ready';
  const hasData = !!(resume.resumeData || resume.data);
  const statusLabel = isExported
    ? 'Exportado'
    : hasData
      ? 'Pronto para revisao'
      : 'Rascunho';

  const statusColors = {
    exported: 'bg-green-50 text-green-700 border-green-100',
    ready: 'bg-blue-50 text-blue-700 border-blue-100',
    draft: 'bg-amber-50 text-amber-700 border-amber-100',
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

  return (
    <Card
      className={cn(
        'relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-white transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl',
        isHighlighted && 'border-brand/70 ring-2 ring-brand/30'
      )}
    >
      {isHighlighted ? (
        <div className="absolute right-3 top-3 rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-foreground">
          Novo
        </div>
      ) : null}

      <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
        <div className={`rounded-lg p-2 ${isExported ? 'bg-green-50 text-green-600' : 'bg-brand/5 text-brand'}`}>
          {isExported ? <FileText size={22} /> : <Files size={22} />}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full hover:bg-red-50 hover:text-red-600"
          onClick={() => onDelete(resume)}
          title="Excluir"
          aria-label="Excluir curriculo"
        >
          <Trash2 size={18} />
        </Button>
      </CardHeader>

      <CardContent className="flex-1 pb-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={`border-none px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${statusColor}`}
            >
              {statusLabel}
            </Badge>
            <div className="flex items-center gap-1 rounded-full bg-muted/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              <Globe2 size={10} />
              {resume.targetLanguage?.toUpperCase() || 'PT'}
            </div>
            {resume.pdfTemplate ? (
              <div className="flex items-center gap-1 rounded-full bg-muted/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <FileText size={10} />
                {templateLabel}
              </div>
            ) : null}
          </div>

          <div>
            <h3 className="line-clamp-1 text-lg font-bold leading-tight">
              {displayTitle}
            </h3>
            {displayCompany ? (
              <p className="text-sm font-medium text-muted-foreground">
                {displayCompany}
              </p>
            ) : null}
          </div>

          <p className="line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground/80">
            {resume.jobDescription || 'Personalizado para os requisitos da vaga.'}
          </p>
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/40 bg-muted/[0.02] pt-3">
        <div className="w-full space-y-3">
          <div className="flex items-center text-[10px] font-medium text-muted-foreground">
            <Clock size={12} className="mr-1.5 opacity-60" />
            Atualizado {getRelativeTime(resume.updatedAt || resume.createdAt)}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button variant="outline" size="sm" className="justify-start gap-2" onClick={() => onView(resume)}>
              <Eye size={14} />
              Visualizar
            </Button>
            <Button variant="outline" size="sm" className="justify-start gap-2" onClick={() => onEdit(resume)}>
              <Pencil size={14} />
              Editar
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="justify-start gap-2"
              onClick={() => onDownload(resume.id)}
              disabled={!isExported}
              title={isExported ? 'Baixar PDF' : 'Finalize no modo de revisao para habilitar PDF'}
            >
              <Download size={14} />
              Baixar PDF
            </Button>
            {hasData ? (
              <Button
                variant="outline"
                size="sm"
                className="justify-start gap-2"
                onClick={() => onRegenerate(resume)}
              >
                <RefreshCw size={14} />
                Nova versao
              </Button>
            ) : (
              <div className="hidden sm:block" />
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}