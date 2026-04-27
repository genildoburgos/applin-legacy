'use client';

import { useEffect, useState } from 'react';
import { useCurriculosFlowStore } from '@/store/curriculosFlowStore';
import { useAuthStore } from '@/store/authStore';
import { resumesService } from '@/services/resumes.service';
import ResultsGallery from '@/components/curriculos/ResultsGallery';
import { resolveExportTemplate } from '@/components/curriculos/PaywallGuard';
import ProcessLogAnimation from '@/components/curriculos/ProcessLogAnimation';
import { Button } from '@/components/ui/button';
import { PlusCircle, Files, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { Resume } from '@/types';
import { useRouter, useSearchParams } from 'next/navigation';

export default function AppPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fsmState = useCurriculosFlowStore((s) => s.fsmState);
  const setFsmState = useCurriculosFlowStore((s) => s.setFsmState);
  const hydrateFromStorage = useCurriculosFlowStore((s) => s.hydrateFromStorage);
  const jobDescription = useCurriculosFlowStore((s) => s.jobDescription);
  const file = useCurriculosFlowStore((s) => s.file);
  const rawText = useCurriculosFlowStore((s) => s.rawText);
  const candidateId = useCurriculosFlowStore((s) => s.candidateId);
  const resumeId = useCurriculosFlowStore((s) => s.resumeId);
  const targetLanguage = useCurriculosFlowStore((s) => s.targetLanguage);
  const previewData = useCurriculosFlowStore((s) => s.previewData);
  const setGenerationResult = useCurriculosFlowStore((s) => s.setGenerationResult);
  const setDraftFields = useCurriculosFlowStore((s) => s.setDraftFields);
  const setShouldResumeAfterAuth = useCurriculosFlowStore((s) => s.setShouldResumeAfterAuth);
  const persistDraft = useCurriculosFlowStore((s) => s.persistDraft);
  const inlineEdits = useCurriculosFlowStore((s) => s.inlineEdits);
  const selectedTemplate = useCurriculosFlowStore((s) => s.selectedTemplate);
  const flowError = useCurriculosFlowStore((s) => s.error);
  const setError = useCurriculosFlowStore((s) => s.setError);

  const credits = useAuthStore((s) => s.credits);
  const accountPlan = useAuthStore((s) => s.accountPlan);
  const fetchCredits = useAuthStore((s) => s.fetchCredits);

  const [isExporting, setIsExporting] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [isLoadingResumes, setIsLoadingResumes] = useState(false);

  // Geração automática se houver draft
  const runGeneration = async () => {
    try {
      setFsmState('GENERATING');
      
      let currentResumeId = resumeId;
      let currentCandidateId = candidateId;

      if (file || rawText.trim()) {
        const generated = await resumesService.generateResumeFromFile({
          file: file ?? undefined,
          rawText: rawText.trim() || undefined,
          jobDescription: jobDescription.trim(),
          targetLanguage: targetLanguage,
        });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.resumeId;
      } else if (candidateId) {
        const generated = await resumesService.generateResume({
          candidateId: candidateId,
          jobDescription: jobDescription.trim(),
          targetLanguage: targetLanguage,
        });
        currentCandidateId = generated.candidateId;
        currentResumeId = generated.id;
      }

      if (!currentResumeId || !currentCandidateId) {
        throw new Error('Não foi possível gerar o rascunho de currículo.');
      }

      const resume = await resumesService.getById(currentResumeId);
      setGenerationResult({
        candidateId: currentCandidateId,
        resumeId: currentResumeId,
        previewData: (resume.data ?? resume.resumeData ?? {}) as Record<string, unknown>,
      });
      setDraftFields({ inlineEdits: {} });
      setShouldResumeAfterAuth(false, null);
      persistDraft();
    } catch (error: any) {
      setError(error.message || 'Falha ao gerar currículo.');
    }
  };

  const fetchResumes = async () => {
    setIsLoadingResumes(true);
    try {
      const list = await resumesService.listResumes();
      setResumes(list);
      if (list.length === 0 && fsmState === 'RESUME_LIST') {
        setFsmState('EMPTY_STATE');
      }
    } catch (error) {
      console.error('Failed to fetch resumes', error);
    } finally {
      setIsLoadingResumes(false);
    }
  };

  const handleApplyEdits = (updates: Record<string, unknown>) => {
    const base = (previewData ?? {}) as Record<string, unknown>;
    const next = { ...base, ...updates };
    setDraftFields({
      previewData: next,
      inlineEdits: { ...inlineEdits, ...updates },
    });
    persistDraft();
  };

  const flushInlineEdits = async () => {
    if (!resumeId || !previewData) return;
    if (Object.keys(inlineEdits).length === 0) return;

    setIsAutoSaving(true);
    try {
      const updated = await resumesService.updateResume(resumeId, {
        data: previewData!,
      });
      setDraftFields({
        previewData: (updated.data ?? updated.resumeData ?? previewData) as Record<string, unknown>,
        inlineEdits: {},
      });
      persistDraft();
      setLastSavedAt(new Date().toISOString());
    } catch (error: any) {
      setError(error.message || 'Falha ao salvar edições.');
    } finally {
      setIsAutoSaving(false);
    }
  };

  const handleExport = async () => {
    if (!resumeId || !previewData) return;

    try {
      setIsExporting(true);
      await flushInlineEdits();
      await fetchCredits();
      if (credits <= 0) {
        setFsmState('PAYWALL');
        return;
      }
      const exportTemplate = resolveExportTemplate(accountPlan, selectedTemplate);

      await resumesService.generatePdf(resumeId, { templateId: exportTemplate });
      const download = await resumesService.getDownloadUrl(resumeId);
      window.open(download.url, '_blank', 'noopener,noreferrer');
      setFsmState('FINAL_GEN');
    } catch (error: any) {
      setError(error.message || 'Falha ao exportar PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      setFsmState('BOOTSTRAPPING');
      await hydrateFromStorage();
      
      const flowState = useCurriculosFlowStore.getState();
      const hasDraft = flowState.jobDescription.trim() && (flowState.file || flowState.rawText.trim() || flowState.candidateId);
      
      const stateParam = searchParams.get('state');

      if (hasDraft && (flowState.fsmState === 'IDLE_DRAFT' || flowState.fsmState === 'AUTH_PENDING' || flowState.fsmState === 'BOOTSTRAPPING')) {
        void runGeneration();
      } else if (stateParam === 'GENERATING' && !hasDraft) {
        // Se pediu para gerar mas não tem draft, manda pro início do fluxo
        router.push('/curriculos');
      } else {
        // Se não tem draft, busca histórico
        await fetchResumes();
        if (resumes.length > 0) {
          setFsmState('RESUME_LIST');
        } else {
          setFsmState('EMPTY_STATE');
        }
      }
    };

    bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, router]);

  // Dashboard rendering based on state
  switch (fsmState) {
    case 'BOOTSTRAPPING':
    case 'ANALYZING':
    case 'GENERATING':
    case 'RENDERING':
      return (
        <div className="flex h-full flex-col items-center justify-center space-y-8">
          <ProcessLogAnimation state={fsmState === 'GENERATING' ? 'generating' : 'analyzing'} />
          <p className="text-muted-foreground animate-pulse">
            {fsmState === 'GENERATING' ? 'Gerando sua versão otimizada...' : 'Analisando vaga e currículo...'}
          </p>
        </div>
      );

    case 'REVIEW_MODE':
    case 'FINAL_GEN':
      return (
        <ResultsGallery
          isReady={true}
          resumeId={resumeId}
          previewData={previewData}
          selectedTemplate={selectedTemplate}
          onTemplateChange={(template) => {
            setDraftFields({ selectedTemplate: template });
            persistDraft();
          }}
          onApplyEdits={handleApplyEdits}
          isSaving={isAutoSaving}
          hasUnsavedEdits={Object.keys(inlineEdits).length > 0}
          lastSavedAt={lastSavedAt}
          credits={credits}
          accountPlan={accountPlan}
          isExporting={isExporting}
          onExport={() => void handleExport()}
        />
      );

    case 'RESUME_LIST':
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Meus Currículos</h2>
            <Button asChild variant="brand">
              <Link href="/curriculos">
                <PlusCircle className="mr-2 h-4 w-4" /> Novo Currículo
              </Link>
            </Button>
          </div>
          
          {isLoadingResumes ? (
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
                    <span className="text-xs text-muted-foreground">
                      {new Date(resume.updatedAt || resume.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="mb-2 line-clamp-1 font-semibold">{resume.jobTitle || 'Currículo Otimizado'}</h3>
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

    case 'EMPTY_STATE':
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="mb-6 rounded-full bg-brand/10 p-6 text-brand">
            <PlusCircle size={48} />
          </div>
          <h2 className="mb-2 text-2xl font-bold">Nenhum currículo encontrado</h2>
          <p className="mb-8 max-w-md text-muted-foreground">
            Você ainda não gerou nenhum currículo otimizado. Comece agora enviando seu currículo e a descrição da vaga.
          </p>
          <Button asChild size="lg" variant="brand">
            <Link href="/curriculos">Gerar meu primeiro currículo</Link>
          </Button>
        </div>
      );

    case 'PAYWALL':
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="mb-6 rounded-full bg-brand/10 p-6 text-brand">
            <CreditCard size={48} />
          </div>
          <h2 className="mb-2 text-2xl font-bold">Seus créditos acabaram</h2>
          <p className="mb-8 max-w-md text-muted-foreground">
            Para gerar e exportar novos currículos, você precisa adquirir créditos ou assinar um plano.
          </p>
          <Button size="lg" variant="brand" onClick={() => {/* TODO: Implement checkout */}}>
            Comprar Créditos
          </Button>
        </div>
      );

    case 'ERROR':
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <h2 className="mb-2 text-2xl font-bold text-destructive">Ops! Algo deu errado</h2>
          <p className="mb-8 max-w-md text-muted-foreground">{flowError}</p>
          <Button variant="outline" onClick={() => setFsmState('BOOTSTRAPPING')}>
            Tentar novamente
          </Button>
        </div>
      );

    default:
      return null;
  }
}
