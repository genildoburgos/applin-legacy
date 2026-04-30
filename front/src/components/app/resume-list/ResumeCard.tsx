import { Resume } from '@/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Files, Trash2, ChevronRight, Download, Clock, Globe2, FileText } from 'lucide-react';

interface ResumeCardProps {
  resume: Resume;
  onOpen: (resume: Resume) => void;
  onDownload: (id: string) => void;
  onDelete: (resume: Resume) => void;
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

export function ResumeCard({ resume, onOpen, onDownload, onDelete }: ResumeCardProps) {
  const isExported = resume.pdfStatus === 'ready';
  const hasData = !!(resume.resumeData || resume.data);
  const statusLabel = isExported
    ? 'Exportado'
    : hasData
      ? 'Pronto para revisão'
      : 'Rascunho';

  const statusColors = {
    exported: 'bg-green-50 text-green-700 border-green-100',
    ready: 'bg-blue-50 text-blue-700 border-blue-100',
    draft: 'bg-amber-50 text-amber-700 border-amber-100',
  };

  const currentStatus = isExported ? 'exported' : hasData ? 'ready' : 'draft';
  const statusColor = statusColors[currentStatus];

  // Logic for Title and Company
  // Sometimes jobTitle is "Cargo @ Empresa" or just "Cargo"
  const jobTitleRaw = resume.jobTitle || 
    (((resume.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)?.label as string) || 
    'Currículo otimizado';
  
  let displayTitle = jobTitleRaw;
  let displayCompany = '';

  if (jobTitleRaw.includes('@')) {
    const [title, company] = jobTitleRaw.split('@').map(s => s.trim());
    displayTitle = title;
    displayCompany = company;
  }

  const templateLabel = resume.pdfTemplate 
    ? resume.pdfTemplate.charAt(0).toUpperCase() + resume.pdfTemplate.slice(1)
    : 'Padrão';

  return (
    <Card
      onClick={() => onOpen(resume)}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border/60 bg-white transition-all hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl"
    >
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
        <div className={`rounded-lg p-2 ${isExported ? 'bg-green-50 text-green-600' : 'bg-brand/5 text-brand'}`}>
          {isExported ? <FileText size={22} /> : <Files size={22} />}
        </div>

        <div className="flex items-center gap-1 transition-opacity sm:opacity-0 group-hover:opacity-100">
          {isExported && (
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full hover:bg-green-50 hover:text-green-600"
              onClick={(e) => {
                e.stopPropagation();
                onDownload(resume.id);
              }}
              title="Baixar PDF"
            >
              <Download size={18} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full hover:bg-red-50 hover:text-red-600"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(resume);
            }}
            title="Excluir"
          >
            <Trash2 size={18} />
          </Button>
        </div>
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
            {resume.pdfTemplate && (
              <div className="flex items-center gap-1 rounded-full bg-muted/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                <FileText size={10} />
                {templateLabel}
              </div>
            )}
          </div>

          <div>
            <h3 className="line-clamp-1 text-lg font-bold leading-tight transition-colors group-hover:text-brand">
              {displayTitle}
            </h3>
            {displayCompany && (
              <p className="text-sm font-medium text-muted-foreground">
                {displayCompany}
              </p>
            )}
          </div>

          <p className="line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground/80">
            {resume.jobDescription || 'Personalizado para os requisitos da vaga.'}
          </p>
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/40 bg-muted/[0.02] pt-3">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center text-[10px] font-medium text-muted-foreground">
            <Clock size={12} className="mr-1.5 opacity-60" />
            Atualizado {getRelativeTime(resume.updatedAt || resume.createdAt)}
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-brand transition-transform group-hover:translate-x-1">
            Abrir <ChevronRight size={14} />
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
