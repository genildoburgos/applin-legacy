'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ResumeAnalysis } from '@/types';
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Download,
  Pencil,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { trackEvent } from '@/lib/analytics';

interface AnalysisModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis: ResumeAnalysis | null;
  resumeId: string;
  isLoading: boolean;
  onReviewInEditor: () => void;
  onDownloadPdf: () => void;
}

function ScoreIndicator({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreColor = (s: number) => {
    if (s >= 75) return 'text-emerald-500';
    if (s >= 50) return 'text-amber-500';
    return 'text-red-500';
  };

  const getScoreLabel = (s: number) => {
    if (s >= 75) return 'Excelente alinhamento';
    if (s >= 50) return 'Bom alinhamento';
    return 'Alinhamento parcial';
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-28 w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-border"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn('transition-all duration-1000', getScoreColor(score))}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('text-2xl font-bold', getScoreColor(score))}>{score}%</span>
        </div>
      </div>
      <p className="text-xs font-medium text-muted-foreground">{getScoreLabel(score)}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 p-8">
      <Loader2 className="h-8 w-8 animate-spin text-brand" />
      <p className="text-sm text-muted-foreground">Carregando análise...</p>
    </div>
  );
}

function ErrorState() {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 p-8 text-center">
      <AlertCircle className="h-8 w-8 text-muted-foreground/50" />
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">Análise indisponível</p>
        <p className="text-xs text-muted-foreground">
          Não foi possível carregar a análise deste currículo. Você ainda pode revisar e baixar o PDF normalmente.
        </p>
      </div>
    </div>
  );
}

export function AnalysisModal({
  open,
  onOpenChange,
  analysis,
  resumeId,
  isLoading,
  onReviewInEditor,
  onDownloadPdf,
}: AnalysisModalProps) {
  const getLanguageLabel = (lang: string) => {
    switch (lang) {
      case 'pt': return 'Português';
      case 'en': return 'English';
      case 'es': return 'Español';
      default: return lang;
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      trackEvent('modal_analise_fechado', { resumeId });
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-xl border-border bg-elevated p-0 shadow-2xl sm:max-w-3xl"
      >
        {isLoading ? (
          <LoadingState />
        ) : !analysis ? (
          <>
            <ErrorState />
            <div className="flex justify-end border-t border-border p-4">
              <Button variant="ghost" size="sm" onClick={() => handleOpenChange(false)}>
                Fechar
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Header */}
            <div className="border-b border-border p-6 pb-4">
              <DialogHeader className="space-y-2">
                <div className="flex items-center justify-between">
                  <DialogTitle className="text-lg font-semibold tracking-tight">
                    Currículo gerado com sucesso
                  </DialogTitle>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => handleOpenChange(false)}
                  >
                    <X size={16} />
                  </Button>
                </div>
                <DialogDescription className="text-sm text-muted-foreground">
                  Veja o alinhamento com a vaga antes de revisar ou baixar seu currículo.
                </DialogDescription>
              </DialogHeader>
            </div>

            {/* Body */}
            <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[1fr_220px]">
              {/* Left: Score + Lists */}
              <div className="space-y-6">
                {/* Score */}
                <div className="flex items-center gap-6">
                  <ScoreIndicator score={analysis.alignmentScore} />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">Alinhamento com a vaga</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Baseado nos requisitos identificados na descrição da vaga e nas experiências do seu currículo.
                    </p>
                  </div>
                </div>

                {/* Strengths */}
                {analysis.strengths.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
                      <CheckCircle2 size={14} />
                      Pontos fortes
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
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-500">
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
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-500">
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
              </div>

              {/* Right: Metadata */}
              <div className="space-y-4 rounded-lg border border-border bg-surface/30 p-4">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Detalhes
                </h4>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">Idioma</dt>
                    <dd className="text-xs font-medium text-foreground">{getLanguageLabel(analysis.language)}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">Template</dt>
                    <dd className="text-xs font-medium capitalize text-foreground">{analysis.template}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">Crédito utilizado</dt>
                    <dd className="text-xs font-medium text-foreground">{analysis.creditsUsed}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">Próximo passo</dt>
                    <dd className="text-xs font-medium text-brand">Revisar e baixar PDF</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Ethical disclaimer */}
            <div className="border-t border-border bg-surface/20 px-6 py-3">
              <p className="text-[10px] leading-relaxed text-muted-foreground/70">
                A IA reorganiza e destaca suas experiências reais — nunca inventa informações. Revise o resultado antes de enviar.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-2 border-t border-border p-4 sm:flex-row sm:justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleOpenChange(false)}
                className="text-xs font-bold uppercase tracking-widest text-muted-foreground"
              >
                Fechar
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onReviewInEditor}
                className="text-xs font-bold uppercase tracking-widest"
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Revisar no editor
              </Button>
              <Button
                variant="brand"
                size="sm"
                onClick={onDownloadPdf}
                className="text-xs font-bold uppercase tracking-widest shadow-lg shadow-brand/10"
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                Baixar PDF
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
