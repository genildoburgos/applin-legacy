'use client';

import { Check, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBillingCatalog } from '@/hooks/useBillingCatalog';
import type { PlanId } from '@/lib/billing';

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
  description: string;
  items: string[];
}> = [
  {
    id: 'CURRICULUM_PRO',
    title: 'Currículo Pro',
    description: 'Um currículo profissional, organizado e pronto para candidatura.',
    items: ['Currículo otimizado com IA', 'PDF e DOCX editável', 'Modelos profissionais'],
  },
  {
    id: 'APPLICATION_KIT',
    title: 'Candidatura para a Vaga',
    description: 'Currículo adaptado para a oportunidade que você quer disputar.',
    items: ['Tudo do Currículo Pro', 'Adaptação para a vaga', 'Relatório de compatibilidade', 'Textos para candidatura'],
  },
  {
    id: 'INTERVIEW_KIT',
    title: 'Candidatura + Entrevista',
    description: 'Materiais completos para candidatura e preparação para entrevista.',
    items: ['Tudo da Candidatura', 'Perguntas prováveis', 'Respostas sugeridas', 'Roteiro de apresentação'],
  },
];

function formatPlanPrice(priceInCents: number | undefined): string {
  if (typeof priceInCents !== 'number' || !Number.isFinite(priceInCents)) return 'Preço no checkout';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(priceInCents / 100);
}

export function ServicePlanModal({
  open,
  hasJob,
  isSubmitting,
  onOpenChange,
  onSelect,
}: ServicePlanModalProps) {
  const { config, isLoading, error } = useBillingCatalog();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto p-5 sm:p-7">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-xl font-bold">Escolha o serviço ideal</DialogTitle>
          <DialogDescription>
            O pagamento é único. Depois da confirmação, seus materiais serão preparados e enviados para o e-mail informado.
          </DialogDescription>
        </DialogHeader>

        {!hasJob && (
          <p className="rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            Como você não informou uma vaga, a candidatura será preparada com foco na profissão escolhida.
          </p>
        )}

        {error && <p className="text-sm font-medium text-destructive">Não foi possível carregar os preços agora.</p>}

        <div className="grid gap-4 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const catalogPlan = config?.plans?.find((item) => item.id === plan.id);
            return (
              <article key={plan.id} className="flex flex-col rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
                <div>
                  <h3 className="text-base font-bold">{plan.title}</h3>
                  <p className="mt-2 min-h-10 text-xs leading-relaxed text-muted-foreground">{plan.description}</p>
                  <p className="mt-4 text-2xl font-black text-foreground">
                    {isLoading ? '...' : formatPlanPrice(catalogPlan?.priceInCents)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Pagamento único</p>
                </div>

                <ul className="mt-5 flex-1 space-y-2 text-xs text-muted-foreground">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  type="button"
                  className="mt-6 w-full"
                  variant={plan.id === 'APPLICATION_KIT' ? 'brand' : 'outline'}
                  disabled={isLoading || isSubmitting || !catalogPlan}
                  onClick={() => onSelect(plan.id)}
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Preparando checkout" /> : 'Continuar para pagamento'}
                </Button>
              </article>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
