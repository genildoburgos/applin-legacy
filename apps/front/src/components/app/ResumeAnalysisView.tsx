'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ResumeAnalysis, ResumeData } from '@/types';
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Download,
  Pencil,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackEvent } from '@/lib/analytics';
import ResumePreviewCanvas from '@/components/curriculos/ResumePreviewCanvas';
import { resumesService } from '@/services/resumes.service';

interface ResumeAnalysisViewProps {
  resumeId: string;
  previewData: Record<string, unknown> | null;
  selectedTemplate: string;
  onEditMode: () => void;
  onDownloadPdf: () => void;
  isExporting: boolean;
  onTemplateChange?: (template: string) => void;
  onSaveEdit?: (data: Record<string, unknown>) => Promise<void> | void;
}

function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreColor = (s: number) => {
    if (s >= 75) return 'text-emerald-500';
    if (s >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  return (
    <div className="flex items-center justify-center">
      <div className="relative h-16 w-16 shrink-0">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="6" className="text-border" />
          <circle
            cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn('transition-all duration-1000', getScoreColor(score))}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('text-lg font-bold', getScoreColor(score))}>{score}%</span>
        </div>
      </div>
    </div>
  );
}

export default function ResumeAnalysisView({
  resumeId,
  previewData,
  selectedTemplate,
  onEditMode,
  onDownloadPdf,
  isExporting,
  onTemplateChange,
  onSaveEdit,
}: ResumeAnalysisViewProps) {
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!resumeId) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(false);

      const cached = sessionStorage.getItem(`analysis_${resumeId}`);
      if (cached) {
        sessionStorage.removeItem(`analysis_${resumeId}`);
        try {
          const parsed = JSON.parse(cached) as ResumeAnalysis;
          if (!cancelled) {
            setAnalysis(parsed);
            setIsLoading(false);
            trackEvent('analise_pos_geracao_visualizada', { resumeId });
            return;
          }
        } catch { /* fall through */ }
      }

      try {
        const data = await resumesService.getAnalysis(resumeId);
        if (!cancelled) {
          setAnalysis(data);
        }
      } catch {
        if (!cancelled) {
          setError(true);
          setAnalysis(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();
    return () => { cancelled = true; };
  }, [resumeId]);

  return (
    <div className="mx-auto max-w-[1700px] px-3 py-3 sm:px-4 md:px-5 lg:px-6">
      {/* Header Navigation */}
      <div className="mb-4 flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
          onClick={onEditMode}
        >
          <ArrowLeft className="mr-1.5 h-4 w-4 opacity-60" />
          Voltar
        </Button>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[380px_minmax(0,1fr)]">
        {/* Left: Premium Analysis Hero & Details */}
        <div className="min-w-0 space-y-4 xl:sticky xl:top-4 xl:max-h-[calc(100vh-2rem)] xl:self-start xl:overflow-y-auto xl:pr-2">
          {isLoading ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-border bg-surface/30">
              <Loader2 className="h-6 w-6 animate-spin text-brand" />
              <p className="mt-3 text-xs text-muted-foreground">Carregando inteligência da IA...</p>
            </div>
          ) : error || !analysis ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-border bg-surface/30 p-6 text-center">
              <AlertCircle className="h-6 w-6 text-muted-foreground/50" />
              <p className="mt-3 text-sm font-medium text-foreground">Análise indisponível</p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Você ainda pode editar seu currículo e baixar o PDF.
              </p>
              <Button variant="outline" size="sm" className="mt-4" onClick={onEditMode}>
                Acessar Editor
              </Button>
            </div>
          ) : (
            <>
              {/* Premium Hero Section */}
              <div className="rounded-2xl border border-brand/20 bg-gradient-to-b from-brand/10 to-surface/50 p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-5">
                  <ScoreRing score={analysis.alignmentScore} />
                  <div>
                    <h2 className="text-xl font-bold text-foreground tracking-tight">
                      {analysis.alignmentScore >= 75 ? 'Excelente alinhamento' : analysis.alignmentScore >= 50 ? 'Bom alinhamento' : 'Alinhamento parcial'}
                    </h2>
                    <p className="text-sm font-medium text-muted-foreground mt-0.5">
                      Pronto para análise ATS
                    </p>
                  </div>
                </div>
                
                <div className="mt-5 space-y-2">
                  {analysis.improvements && analysis.improvements.length > 0 && (
                    <div className="flex items-center gap-2 text-sm font-medium text-brand">
                      <Sparkles size={16} className="shrink-0" />
                      <span>+{analysis.improvements.length} melhorias estratégicas aplicadas</span>
                    </div>
                  )}
                  {analysis.strengths && analysis.strengths.length > 0 && (
                    <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 dark:text-emerald-500">
                      <CheckCircle2 size={16} className="shrink-0" />
                      <span>+{analysis.strengths.length} keywords ATS identificadas</span>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Button 
                    variant="brand" 
                    className="w-full font-bold shadow-md shadow-brand/20 sm:flex-1"
                    onClick={onEditMode}
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Revisar alterações
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full bg-background sm:flex-1"
                    onClick={onDownloadPdf}
                    disabled={isExporting}
                  >
                    {isExporting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="mr-2 h-4 w-4" />
                    )}
                    Baixar PDF
                  </Button>
                </div>
              </div>

              {/* Improvements */}
              {analysis.improvements && analysis.improvements.length > 0 && (
                <div className="rounded-xl border border-border bg-surface/30 p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand">
                    <Sparkles size={14} />
                    O que a IA melhorou
                  </h4>
                  <ul className="space-y-3">
                    {analysis.improvements.map((item, i) => (
                      <li key={i} className="flex flex-col gap-1">
                        <span className="text-xs font-bold text-foreground">
                          {item.title}
                        </span>
                        <span className="text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Strengths */}
              {analysis.strengths.length > 0 && (
                <div className="rounded-xl border border-border bg-surface/30 p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
                    <CheckCircle2 size={14} />
                    Pontos fortes (ATS)
                  </h4>
                  <ul className="space-y-2">
                    {analysis.strengths.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90">
                        <CheckCircle2 size={12} className="mt-0.5 shrink-0 text-emerald-500/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Attention Points */}
              {analysis.attentionPoints.length > 0 && (
                <div className="rounded-xl border border-border bg-surface/30 p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-500">
                    <AlertTriangle size={14} />
                    Pontos de atenção
                  </h4>
                  <ul className="space-y-2">
                    {analysis.attentionPoints.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90">
                        <AlertTriangle size={12} className="mt-0.5 shrink-0 text-amber-500/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {analysis.recommendations.length > 0 && (
                <div className="rounded-xl border border-border bg-surface/30 p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-500">
                    <Lightbulb size={14} />
                    Recomendações
                  </h4>
                  <ul className="space-y-2">
                    {analysis.recommendations.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90">
                        <Lightbulb size={12} className="mt-0.5 shrink-0 text-blue-500/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Metadata + Disclaimer */}
              <div className="rounded-xl border border-border bg-surface/30 p-4 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground sm:justify-start">
                  <span>Idioma: {analysis.language === 'pt' ? 'PT' : analysis.language === 'en' ? 'EN' : 'ES'}</span>
                  <span className="text-border">•</span>
                  <span className="capitalize">Modelo: {analysis.template}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground/60">
                  A IA otimiza o conteúdo com base em suas experiências reais, maximizando o alinhamento com sistemas ATS sem inventar informações.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Right: Preview */}
        <div className="min-w-0 xl:pl-4">
          <ResumePreviewCanvas
            resumeId={resumeId}
            resumeData={previewData as ResumeData | null}
            selectedTemplate={selectedTemplate}
            onTemplateChange={onTemplateChange}
            onSaveEdit={onSaveEdit}
          />
        </div>
      </div>
    </div>
  );
}
