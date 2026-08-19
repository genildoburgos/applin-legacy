'use client';

import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LaborIllusionProps {
  hasJob: boolean;
  status: 'processing' | 'failed';
  onRetry: () => void;
  onManual: () => void;
}

export function LaborIllusion({ hasJob, status, onRetry, onManual }: LaborIllusionProps) {
  const steps = ['Processando seu currículo', 'Identificando experiências', 'Organizando competências', 'Preparando recomendações'];
  if (status === 'failed') return <div className="space-y-5 rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-center"><h2 className="text-lg font-bold">Não conseguimos organizar tudo.</h2><p className="text-sm text-muted-foreground">Você pode tentar novamente ou completar os dados manualmente.</p><div className="space-y-2"><Button type="button" variant="brand" onClick={onRetry} className="min-h-[44px] w-full">Tentar novamente</Button><button type="button" onClick={onManual} className="min-h-[44px] w-full text-sm font-semibold text-muted-foreground underline">Completar dados manualmente</button></div></div>;
  return <div className="space-y-6 animate-in fade-in duration-300"><div><h2 className="text-xl font-bold tracking-tight">Analisando com IA</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Nossa inteligência artificial está processando suas informações.</p></div><div className="space-y-3" aria-live="polite">{steps.map((label, index) => <div key={label} className="flex items-center gap-3 rounded-xl border border-border/60 bg-surface/20 p-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">{index === 0 ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : index < 2 || hasJob && index === 2 ? <Check className="h-4 w-4" aria-hidden="true" /> : <span className="h-2 w-2 rounded-full bg-border" />}</span><span className="text-sm font-semibold">{label}{hasJob && index === 3 ? ' e comparando com a vaga' : ''}</span></div>)}</div><p className="text-xs text-muted-foreground">Dica: quanto mais completo seu currículo, melhor a análise.</p><Button type="button" disabled variant="brand" className="min-h-[3.2rem] w-full rounded-xl font-bold">Analisando...</Button></div>;
}
