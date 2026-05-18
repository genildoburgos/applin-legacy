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
  Loader2,
  AlertCircle,
  Download,
  Pencil,
  Sparkles,
  ShieldCheck,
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
  isExporting?: boolean;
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
  isExporting = false,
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

  const handleReviewInEditor = () => {
    if (onReviewInEditor) {
      onReviewInEditor();
      return;
    }
    handleOpenChange(false);
  };

  const renderFooterActions = ({ showDisclaimer = false }: { showDisclaimer?: boolean } = {}) => (
    <div className="border-t border-border bg-surface/20 px-6 py-3">
      {showDisclaimer ? (
        <p className="mb-3 text-[10px] leading-relaxed text-muted-foreground/70">
          A IA reorganiza e destaca suas experiências reais — nunca inventa informações. Revise o resultado antes de enviar.
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={handleReviewInEditor}
          className="h-9 px-4 font-medium"
        >
          <Pencil className="mr-2 h-4 w-4" />
          Revisar no editor
        </Button>
        <Button
          variant="brand"
          size="sm"
          onClick={onDownloadPdf}
          disabled={!onDownloadPdf || isExporting}
          className="h-9 px-4 font-semibold shadow-sm shadow-brand/20"
        >
          {isExporting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Baixar currículo em PDF
        </Button>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[92vh] w-[calc(100%-2rem)] max-w-5xl flex-col overflow-hidden rounded-xl border-border bg-elevated p-0 shadow-2xl"
      >
        {isLoading ? (
          <LoadingState />
        ) : !analysis ? (
          <>
            <ErrorState />
            {renderFooterActions()}
          </>
        ) : (
          <>
            {/* Header with actions — always visible */}
            <div className="flex items-center justify-between border-b border-border px-8 py-5">
              <DialogHeader className="space-y-1">
                <DialogTitle className="text-lg font-semibold tracking-tight">
                  {variant === 'readonly' ? 'Análise do currículo' : 'Currículo gerado com sucesso'}
                </DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground">
                  {variant === 'readonly'
                    ? 'Alinhamento entre seu currículo e a vaga.'
                    : 'Veja o alinhamento com a vaga antes de revisar ou baixar seu currículo.'}
                </DialogDescription>
              </DialogHeader>
              <button
                onClick={() => handleOpenChange(false)}
                className="ml-4 shrink-0 rounded-sm p-1 text-muted-foreground/70 transition-colors hover:text-foreground"
                aria-label="Fechar"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-8 py-6">
              {/* Score row + metadata */}
              <div className="mb-8 flex items-center gap-8">
                <ScoreIndicator score={analysis.alignmentScore} />
                <div className="flex-1 space-y-1.5">
                  <p className="text-base font-medium text-foreground">Alinhamento com a vaga</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Baseado nos requisitos identificados na descrição da vaga e nas experiências do seu currículo.
                  </p>
                </div>
                <div className="hidden items-center gap-4 text-xs text-muted-foreground sm:flex">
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

              {/* Improvements section - High prominence */}
              {analysis.improvements && analysis.improvements.length > 0 && (
                <div className="mb-8 rounded-xl border border-brand/20 bg-brand/5 p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-brand">
                      <Sparkles className="h-4 w-4" />
                      Como o Applin melhorou seu currículo
                    </h3>
                    <div className="flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-tight text-brand">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Estratégia Validada
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {analysis.improvements.map((improvement, i) => (
                      <div key={i} className="flex flex-col gap-1.5">
                        <p className="text-sm font-bold text-foreground">
                          {improvement.title}
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {improvement.description}
                        </p>
                      </div>
                    ))}
                  </div>

                  <p className="mt-5 border-t border-brand/10 pt-4 text-[11px] font-medium text-brand/70">
                    Nossa tecnologia estratégica destaca seu perfil para sistemas ATS e recrutadores, aumentando drasticamente suas chances de ser chamado para entrevistas.
                  </p>
                </div>
              )}

              {/* Content grid — 2 columns on desktop */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Strengths */}
                {analysis.strengths.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-500">
                      <CheckCircle2 size={14} />
                      Pontos fortes
                    </h4>
                    <ul className="space-y-2">
                      {analysis.strengths.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/90">
                          <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-500/60" />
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
                        <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/90">
                          <AlertTriangle size={13} className="mt-0.5 shrink-0 text-amber-500/60" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommendations — full width */}
                {analysis.recommendations.length > 0 && (
                  <div className="space-y-3 md:col-span-2">
                    <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-500">
                      <Lightbulb size={14} />
                      Recomendações
                    </h4>
                    <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                      {analysis.recommendations.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/90">
                          <Lightbulb size={13} className="mt-0.5 shrink-0 text-blue-500/60" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {renderFooterActions({ showDisclaimer: true })}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
