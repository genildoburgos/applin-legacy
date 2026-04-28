'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Files, 
  PlusCircle, 
  Trash2, 
  Calendar, 
  ChevronRight, 
  Download,
  Search,
  AlertCircle,
  Clock,
  Edit3,
  Globe2,
  MoreVertical
} from 'lucide-react';
import Link from 'next/link';
import { Resume } from '@/types';
import { resumesService } from '@/services/resumes.service';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { EmptyState } from './EmptyState';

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
  } catch (e) {
    return 'recentemente';
  }
}

export function ResumeListState() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);

  const fetchResumes = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await resumesService.listResumes();
      setResumes(list);
    } catch (error) {
      console.error('Failed to fetch resumes', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Tem certeza que deseja excluir este currículo?')) return;
    
    try {
      await resumesService.deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
    } catch (error) {
      console.error('Failed to delete resume', error);
      alert('Falha ao excluir currículo.');
    }
  };

  const handleOpenEditor = (resume: Resume) => {
    setGenerationResult({
      candidateId: resume.candidateId,
      resumeId: resume.id,
      previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
    });
    setFsmState('RESUME_PREVIEW');
  };

  const handleDownload = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      const download = await resumesService.getDownloadUrl(id);
      window.open(download.url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Failed to download PDF', error);
      alert('Falha ao baixar PDF.');
    }
  };

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const filteredResumes = resumes.filter(r => 
    (r.jobTitle || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.jobDescription || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (((r.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)?.label as string || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isLoading && resumes.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Meus Currículos</h2>
          <p className="text-muted-foreground text-sm">Gerencie, edite e exporte suas otimizações.</p>
        </div>
        <Button asChild variant="brand" className="h-12 px-6 shadow-md hover:shadow-lg transition-all group">
          <Link href="/app?state=GENERATING">
            <PlusCircle className="mr-2 h-5 w-5 group-hover:rotate-90 transition-transform duration-300" /> 
            <span className="font-bold">Novo Currículo</span>
          </Link>
        </Button>
      </div>

      <div className="flex items-center gap-3 max-w-xl bg-white border border-border/60 rounded-2xl px-4 py-2.5 shadow-sm focus-within:ring-2 focus-within:ring-brand/10 focus-within:border-brand/30 transition-all">
        <Search size={20} className="text-muted-foreground" />
        <input 
          type="text" 
          placeholder="Buscar por vaga, empresa ou título..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-base w-full placeholder:text-muted-foreground/60"
        />
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-[240px] animate-pulse rounded-2xl bg-muted/30 border border-border/40" />
          ))}
        </div>
      ) : (
        <>
          {filteredResumes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-muted/5 rounded-3xl border border-dashed border-border/60">
              <div className="bg-muted/10 p-4 rounded-full mb-4">
                <Search className="text-muted-foreground/40" size={32} />
              </div>
              <p className="font-semibold text-muted-foreground">Nenhum resultado encontrado</p>
              <p className="text-sm text-muted-foreground/60">Tente ajustar seus termos de busca.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredResumes.map((resume) => {
                const isExported = resume.pdfStatus === 'ready';
                const hasData = !!(resume.resumeData || resume.data);
                const statusLabel = isExported ? 'Exportado' : hasData ? 'Pronto' : 'Rascunho';
                const statusColor = isExported 
                  ? 'bg-green-50 text-green-700 border-green-100' 
                  : hasData 
                    ? 'bg-blue-50 text-blue-700 border-blue-100' 
                    : 'bg-amber-50 text-amber-700 border-amber-100';

                return (
                  <Card 
                    key={resume.id} 
                    onClick={() => handleOpenEditor(resume)}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-white transition-all hover:border-brand/40 hover:shadow-xl hover:-translate-y-1 cursor-pointer"
                  >
                    <CardHeader className="pb-2 flex-row items-start justify-between space-y-0">
                      <div className={`p-2 rounded-lg ${isExported ? 'bg-green-50 text-green-600' : 'bg-brand/5 text-brand'}`}>
                        <Files size={22} />
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {isExported && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full hover:bg-green-50 hover:text-green-600"
                            onClick={(e) => handleDownload(e, resume.id)}
                            title="Baixar PDF"
                          >
                            <Download size={16} />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full hover:bg-red-50 hover:text-red-600"
                          onClick={(e) => handleDelete(e, resume.id)}
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="flex-1 pb-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className={`text-[10px] uppercase font-bold tracking-widest border-none ${statusColor}`}>
                            {statusLabel}
                          </Badge>
                          <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-muted/30">
                            <Globe2 size={10} />
                            {resume.targetLanguage === 'pt' ? 'PT-BR' : resume.targetLanguage === 'en' ? 'EN' : 'ES'}
                          </div>
                        </div>
                        
                        <h3 className="line-clamp-1 font-bold text-lg leading-tight group-hover:text-brand transition-colors">
                          {resume.jobTitle || ((resume.resumeData as Record<string, unknown>)?.basics as Record<string, unknown> | undefined)?.label as string || 'Currículo Otimizado'}
                        </h3>
                        
                        <p className="line-clamp-2 text-xs text-muted-foreground/80 leading-relaxed min-h-[2rem]">
                          {resume.jobDescription || 'Sem descrição da vaga vinculada.'}
                        </p>
                      </div>
                    </CardContent>
                    
                    <CardFooter className="pt-3 border-t border-border/40 bg-muted/[0.02]">
                      <div className="flex items-center justify-between w-full">
                        <div className="flex items-center text-[10px] text-muted-foreground font-medium">
                          <Clock size={12} className="mr-1.5 opacity-60" />
                          Atualizado {getRelativeTime(resume.updatedAt || resume.createdAt)}
                        </div>
                        <div className="text-brand font-bold text-xs flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Editar <ChevronRight size={14} />
                        </div>
                      </div>
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

