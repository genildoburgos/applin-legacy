'use client';

import { Check, Loader2, ShieldCheck, Sparkles, Star } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import { formatPlanPrice as formatPlanPriceFromBilling, type PlanId } from '@/lib/billing';
import { cn } from '@/lib/utils';

interface ServicePlanModalProps {
  open: boolean;
  hasJob: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (planId: PlanId) => void;
}

const PLANS: Array<{
  id: PlanId;
  title: string;
  badge?: string;
  popular?: boolean;
  description: string;
  items: string[];
}> = [
  {
    id: 'CURRICULUM_PRO',
    title: 'Currículo Pro',
    description: 'Um currículo profissional, organizado e pronto para candidatura.',
    items: ['Currículo otimizado por IA', 'PDF pronto para envio', 'Arquivo Word (.DOCX) editável', 'Formatação 100% ATS Safe'],
  },
  {
    id: 'APPLICATION_KIT',
    title: 'Candidatura para a Vaga',
    badge: 'Mais Escolhido',
    popular: true,
    description: 'Currículo adaptado para a vaga específica com relatório de compatibilidade.',
    items: [
      'Tudo do Currículo Pro',
      'Adaptação exata para a vaga',
      'Relatório de compatibilidade ATS',
      'Checklist de palavras-chave da vaga',
    ],
  },
  {
    id: 'INTERVIEW_KIT',
    title: 'Candidatura + Entrevista',
    description: 'Materiais completos para candidatura e preparação para a entrevista.',
    items: [
      'Tudo da Candidatura',
      'Perguntas prováveis da entrevista',
      'Respostas sugeridas alinhadas à vaga',
      'Roteiro de apresentação executiva',
    ],
  },
];

function getDisplayPrice(planId: PlanId, priceInCents?: number): string {
  if (typeof priceInCents === 'number' && Number.isFinite(priceInCents) && priceInCents > 0) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(priceInCents / 100);
  }
  return formatPlanPriceFromBilling(planId, 'pt');
}

export function ServicePlanModal({
  open,
  hasJob,
  isSubmitting,
  onOpenChange,
  onSelect,
}: ServicePlanModalProps) {
  const { config } = useBillingCatalog();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto p-5 sm:p-7">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="text-xl font-black sm:text-2xl">Escolha o serviço ideal para sua fase</DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Pagamento único sem mensalidades. Após a confirmação, o resultado será entregue diretamente no seu e-mail em até 3 minutos.
          </DialogDescription>
        </DialogHeader>

        {!hasJob && (
          <div className="rounded-xl border border-brand/20 bg-brand/5 p-3 text-xs leading-relaxed text-brand font-medium">
            💡 Como você optou por não informar uma vaga agora, utilizaremos sua profissão desejada para direcionar as palavras-chave do setor.
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-3 items-stretch mt-2">
          {PLANS.map((plan) => {
            const catalogPlan = config?.plans?.find((item) => item.id === plan.id);
            const priceLabel = getDisplayPrice(plan.id, catalogPlan?.priceInCents);

            return (
              <article
                key={plan.id}
                className={cn(
                  'relative flex flex-col justify-between rounded-2xl border p-5 transition-all bg-card shadow-xs',
                  plan.popular
                    ? 'border-brand ring-2 ring-brand/20 shadow-md'
                    : 'border-border/80 hover:border-border'
                )}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-foreground">{plan.title}</h3>
                    {plan.popular && <Star className="h-4 w-4 fill-amber-400 text-amber-400" />}
                  </div>
                  <p className="mt-2 min-h-10 text-xs leading-relaxed text-muted-foreground">{plan.description}</p>
                  
                  <div className="mt-4 border-t border-border/50 pt-4">
                    <p className="text-2xl font-black tracking-tight text-foreground">
                      {priceLabel}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-medium">Pagamento único · Sem assinatura</p>
                  </div>
                </div>

                <ul className="mt-5 flex-1 space-y-2.5 text-xs text-muted-foreground">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 stroke-[2.5]" aria-hidden="true" />
                      <span className="leading-tight">{item}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  type="button"
                  className="mt-6 w-full font-bold h-11"
                  variant={plan.popular ? 'brand' : 'outline'}
                  disabled={isSubmitting}
                  onClick={() => onSelect(plan.id)}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-label="Preparando checkout" />
                  ) : (
                    'Contratar e receber por e-mail'
                  )}
                </Button>
              </article>
            );
          })}
        </div>

        {/* Guarantee Banner */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/30 p-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Garantia de 7 dias ou seu dinheiro de volta. Entrega garantida por e-mail.</span>
          </div>
          <div className="flex items-center gap-1.5 font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            <span>Processamento 100% seguro via Mercado Pago</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
