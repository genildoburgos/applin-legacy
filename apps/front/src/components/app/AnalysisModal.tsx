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
  onReviewInEditor?: () => void;
  onDownloadPdf?: () => void;
  /** "full" shows all action buttons; "readonly" shows only the X to close */
  variant?: 'full' | 'readonly';
  /** Template name to display in metadata (overrides analysis.template) */
  templateName?: string;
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
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-24">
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
      <p className="text-[10px] font-medium text-muted-foreground">{getScoreLabel(score)}</p>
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
  variant = 'full',
  templateName,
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
        className="flex max-h-[90vh] w-[calc(100%-2rem)] max-w-4xl flex-col overflow-hidden rounded-xl border-border bg-elevated p-0 shadow-2xl"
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
            {/* Header with actions — always visible */}
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <DialogHeader className="space-y-0.5">
                <DialogTitle className="text-base font-semibold tracking-tight">
                  {variant === 'readonly' ? 'Análise do currículo' : 'Currículo gerado com sucesso'}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {variant === 'readonly'
                    ? 'Alinhamento entre seu currículo e a vaga.'
                    : 'Veja o alinhamento com a vaga antes de revisar ou baixar seu currículo.'}
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-2">
                {variant === 'full' && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onReviewInEditor}
                      className="text-[10px] font-bold uppercase tracking-widest"
                    >
                      <Pencil className="mr-1.5 h-3 w-3" />
                      Revisar
                    </Button>
                    <Button
                      variant="brand"
                      size="sm"
                      onClick={onDownloadPdf}
                      className="text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-brand/10"
                    >
                      <Download className="mr-1.5 h-3 w-3" />
                      Baixar PDF
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="ml-1 text-muted-foreground hover:text-foreground"
                  onClick={() => handleOpenChange(false)}
                >
                  <X size={16} />
                </Button>
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {/* Score row + metadata */}
              <div className="mb-6 flex items-center gap-6">
                <ScoreIndicator score={analysis.alignmentScore} />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-foreground">Alinhamento com a vaga</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Baseado nos requisitos identificados na descrição da vaga e nas experiências do seu currículo.
                  </p>
                </div>
                <div className="hidden items-center gap-4 text-[10px] text-muted-foreground sm:flex">
                  <span><strong className="text-foreground">{getLanguageLabel(analysis.language)}</strong></span>
                  <span className="text-border">|</span>
                  {templateName && (
                    <>
                      <span>Modelo: <strong className="capitalize text-foreground">{templateName}</strong></span>
                      <span className="text-border">|</span>
                    </>
                  )}
                  <span>{analysis.creditsUsed} crédito usado</span>
                </div>
              </div>

              {/* Content grid — 2 columns on desktop */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Strengths */}
                {analysis.strengths.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                      <CheckCircle2 size={13} />
                      Pontos fortes
                    </h4>
                    <ul className="space-y-1.5">
                      {analysis.strengths.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90">
                          <CheckCircle2 size={11} className="mt-0.5 shrink-0 text-emerald-500/60" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Attention Points */}
                {analysis.attentionPoints.length > 0 && (
                  <div className="space-y-2.5">
                    <h4 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-amber-500">
                      <AlertTriangle size={13} />
                      Pontos de atenção
                    </h4>
                    <ul className="space-y-1.5">
                      {analysis.attentionPoints.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90">
                          <AlertTriangle size={11} className="mt-0.5 shrink-0 text-amber-500/60" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommendations — full width */}
                {analysis.recommendations.length > 0 && (
                  <div className="space-y-2.5 md:col-span-2">
                    <h4 className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-blue-500">
                      <Lightbulb size={13} />
                      Recomendações
                    </h4>
                    <ul className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
                      {analysis.recommendations.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/90">
                          <Lightbulb size={11} className="mt-0.5 shrink-0 text-blue-500/60" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Footer disclaimer */}
            <div className="border-t border-border bg-surface/20 px-6 py-2.5">
              <p className="text-[10px] leading-relaxed text-muted-foreground/70">
                A IA reorganiza e destaca suas experiências reais — nunca inventa informações. Revise o resultado antes de enviar.
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
