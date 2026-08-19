'use client';

import { Check, CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CanvasExtractionResult } from '@/features/canvas/domain';

interface AnalysisReportProps {
  result: CanvasExtractionResult;
  onPlans: () => void;
  onReview: () => void;
}

export function AnalysisReport({ result, onPlans, onReview }: AnalysisReportProps) {
  const score = Math.max(0, Math.min(10, result.extractionConfidence > 1 ? result.extractionConfidence / 10 : result.extractionConfidence * 10));
  return <div className="space-y-4 animate-in fade-in duration-300"><div><h2 className="text-xl font-bold tracking-tight">Currículo analisado <span className="text-emerald-600">✓</span></h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{result.personalizedMessage ?? 'Seu currículo já apresenta bons resultados. Podemos reorganizar suas principais competências e conquistas.'}</p></div><div className="rounded-2xl border border-brand/20 bg-brand/5 p-4 text-center"><p className="text-sm font-semibold">Nota do currículo</p><p className="mt-1 text-3xl font-extrabold text-brand">{score.toFixed(1).replace('.', ',')} <span className="text-base text-muted-foreground">/ 10</span></p><p className="mt-1 text-[11px] text-muted-foreground">Avaliação do currículo, não probabilidade de contratação ou garantia de entrevista.</p></div><div className="space-y-3"><section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950"><h3 className="flex items-center gap-2 text-sm font-bold"><Check className="h-4 w-4" aria-hidden="true" />Destaques encontrados</h3><ul className="mt-2 space-y-1 text-xs leading-relaxed">{(result.insights.length ? result.insights : ['Informações importantes do seu currículo foram identificadas.']).map((item) => <li key={item}>• {item}</li>)}</ul></section><section className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-950"><h3 className="flex items-center gap-2 text-sm font-bold"><CircleAlert className="h-4 w-4" aria-hidden="true" />Podemos melhorar</h3><ul className="mt-2 space-y-1 text-xs leading-relaxed">{(result.alerts.length ? result.alerts : ['Revise os dados para deixar seu currículo ainda mais completo.']).map((item) => <li key={item}>• {item}</li>)}</ul></section></div><div className="space-y-2 pt-1"><Button type="button" variant="brand" onClick={onPlans} className="min-h-[3.2rem] w-full rounded-xl font-bold uppercase">Ver planos</Button><button type="button" onClick={onReview} className="min-h-[44px] w-full text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">Revisar dados do currículo</button></div></div>;
}
