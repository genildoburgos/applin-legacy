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
  onBackToList: () => void;
  isExporting: boolean;
}

function ScoreRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 32;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreColor = (s: number) => {
    if (s >= 75) return 'text-emerald-500';
    if (s >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreLabel = (s: number) => {
    if (s >= 75) return 'Excelente';
    if (s >= 50) return 'Bom';
    return 'Parcial';
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-14 w-14 shrink-0">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="5" className="text-border" />
          <circle
            cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn('transition-all duration-1000', getScoreColor(score))}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('text-base font-bold', getScoreColor(score))}>{score}%</span>
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold text-foreground">Alinhamento</p>
        <p className="text-[10px] font-medium text-muted-foreground">{getScoreLabel(score)}</p>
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
  onBackToList,
  isExporting,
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

      // Try sessionStorage fast path (from post-generation redirect)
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

      // Fetch from API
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
    <div className="mx-auto max-w-[1700px] px-2 py-2 sm:px-3 md:px-4 lg:px-5">
      {/* Top bar — compact */}
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-[10px] text-muted-foreground hover:text-foreground"
            onClick={onBackToList}
          >
            <ArrowLeft className="mr-1 h-3 w-3" />
            Voltar
          </Button>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/40">
            Análise do currículo
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onEditMode}
            className="h-7 px-3 text-[10px] font-bold uppercase tracking-widest"
          >
            <Pencil className="mr-1.5 h-3 w-3" />
            Editar
          </Button>
          <Button
            variant="brand"
            size="sm"
            onClick={onDownloadPdf}
            disabled={isExporting}
            className="h-7 px-3 text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-brand/10"
          >
            {isExporting ? (
              <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
            ) : (
              <Download className="mr-1.5 h-3 w-3" />
            )}
            Baixar PDF
          </Button>
        </div>
      </div>

      {/* Main content: Analysis panel + Preview — tighter gap */}
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-[280px_minmax(0,1fr)]">
        {/* Left: Analysis panel — narrower, denser */}
        <div className="min-w-0 space-y-2 xl:sticky xl:top-2 xl:max-h-[calc(100vh-4rem)] xl:self-start xl:overflow-y-auto xl:pr-1">
          {isLoading ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-border bg-surface/30">
              <Loader2 className="h-5 w-5 animate-spin text-brand" />
              <p className="mt-2 text-[10px] text-muted-foreground">Carregando análise...</p>
            </div>
          ) : error || !analysis ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-border bg-surface/30 p-4 text-center">
              <AlertCircle className="h-5 w-5 text-muted-foreground/50" />
              <p className="mt-2 text-xs font-medium text-foreground">Análise indisponível</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                Você ainda pode editar e baixar o PDF.
              </p>
            </div>
          ) : (
            <>
              {/* Score */}
              <div className="rounded-lg border border-border bg-surface/30 p-3">
                <ScoreRing score={analysis.alignmentScore} />
                <p className="mt-1.5 text-[10px] leading-relaxed text-muted-foreground">
                  Baseado nos requisitos da vaga e suas experiências.
                </p>
              </div>

              {/* Improvements */}
              {analysis.improvements && analysis.improvements.length > 0 && (
                <div className="rounded-lg border border-brand/20 bg-brand/5 p-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                    <Sparkles size={12} />
                    O que melhoramos
                  </h4>
                  <ul className="space-y-2">
                    {analysis.improvements.map((item, i) => (
                      <li key={i} className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-bold text-foreground leading-tight">
                          {item.title}
                        </span>
                        <span className="text-[10px] leading-snug text-muted-foreground">
                          {item.description}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Strengths */}
              {analysis.strengths.length > 0 && (
                <div className="rounded-lg border border-border bg-surface/30 p-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                    <CheckCircle2 size={12} />
                    Pontos fortes
                  </h4>
                  <ul className="space-y-1.5">
                    {analysis.strengths.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px] leading-snug text-foreground/90">
                        <CheckCircle2 size={10} className="mt-0.5 shrink-0 text-emerald-500/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Attention Points */}
              {analysis.attentionPoints.length > 0 && (
                <div className="rounded-lg border border-border bg-surface/30 p-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                    <AlertTriangle size={12} />
                    Pontos de atenção
                  </h4>
                  <ul className="space-y-1.5">
                    {analysis.attentionPoints.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px] leading-snug text-foreground/90">
                        <AlertTriangle size={10} className="mt-0.5 shrink-0 text-amber-500/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {analysis.recommendations.length > 0 && (
                <div className="rounded-lg border border-border bg-surface/30 p-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-500">
                    <Lightbulb size={12} />
                    Recomendações
                  </h4>
                  <ul className="space-y-1.5">
                    {analysis.recommendations.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px] leading-snug text-foreground/90">
                        <Lightbulb size={10} className="mt-0.5 shrink-0 text-blue-500/60" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Metadata + Disclaimer — combined */}
              <div className="rounded-lg border border-border bg-surface/30 p-3">
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                  <span>{analysis.language === 'pt' ? 'PT' : analysis.language === 'en' ? 'EN' : 'ES'}</span>
                  <span className="text-border">•</span>
                  <span className="capitalize">{analysis.template}</span>
                  <span className="text-border">•</span>
                  <span>{analysis.creditsUsed} crédito</span>
                </div>
                <p className="mt-1.5 text-[10px] leading-relaxed text-muted-foreground/50">
                  A IA destaca suas experiências reais — nunca inventa informações.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Right: Preview — takes more space */}
        <div className="min-w-0">
          <div className="rounded-lg border border-border bg-white/[0.01] p-1">
            <ResumePreviewCanvas
              resumeId={resumeId}
              resumeData={previewData as ResumeData | null}
              selectedTemplate={selectedTemplate}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
