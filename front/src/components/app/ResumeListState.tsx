'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Files, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Resume } from '@/types';
import { resumesService } from '@/services/resumes.service';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';

export function ResumeListState() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);

  const fetchResumes = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await resumesService.listResumes();
      setResumes(list);
      // Somente altera para EMPTY_STATE se estivermos tentando mostrar a lista
      const currentState = useCurriculosFlowStore.getState().fsmState;
      if (list.length === 0 && currentState === 'RESUME_LIST') {
        setFsmState('EMPTY_STATE');
      }
    } catch (error) {
      console.error('Failed to fetch resumes', error);
    } finally {
      setIsLoading(false);
    }
  }, [setFsmState]);

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este currículo?')) return;
    
    try {
      await resumesService.deleteResume(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      if (resumes.length <= 1) {
        setFsmState('EMPTY_STATE');
      }
    } catch (error) {
      console.error('Failed to delete resume', error);
      alert('Falha ao excluir currículo.');
    }
  };

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Meus Currículos</h2>
        <Button asChild variant="brand">
          <Link href="/app?state=GENERATING">
            <PlusCircle className="mr-2 h-4 w-4" /> Novo Currículo
          </Link>
        </Button>
      </div>
      
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {resumes.map((resume) => (
            <div 
              key={resume.id} 
              className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all hover:border-brand/50 hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <Files className="text-brand" size={24} />
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-muted-foreground">
                    {new Date(resume.updatedAt || resume.createdAt).toLocaleDateString()}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(resume.id)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
              {/* Job title: prefer a derived title or use a fallback */}
              <h3 className="mb-2 line-clamp-1 font-semibold">
                {(resume.resumeData as any)?.basics?.label || resume.jobTitle || 'Currículo Otimizado'}
              </h3>
              <p className="mb-6 line-clamp-2 text-sm text-muted-foreground">
                {resume.jobDescription || 'Sem descrição da vaga'}
              </p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setGenerationResult({
                    candidateId: resume.candidateId,
                    resumeId: resume.id,
                    previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
                  });
                  setFsmState('REVIEW_MODE');
                }}
              >
                Abrir Editor
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
