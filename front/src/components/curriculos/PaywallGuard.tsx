'use client';

import Link from 'next/link';
import { AccountPlan } from '@/types';

interface PaywallGuardProps {
  credits: number;
  accountPlan: AccountPlan | null;
  selectedTemplate: string;
}

const CLASSIC_TEMPLATES = new Set(['minimalist', 'harvard', 'professional']);

function isTemplateAllowed(accountPlan: AccountPlan | null, template: string): boolean {
  if (!accountPlan || accountPlan === 'FREE') {
    return template === 'minimalist';
  }
  if (accountPlan === 'CLASSIC') {
    return CLASSIC_TEMPLATES.has(template);
  }
  return true;
}

export function resolveExportTemplate(accountPlan: AccountPlan | null, selectedTemplate: string): string {
  if (accountPlan === 'FREE') return 'minimalist';
  if (accountPlan === 'CLASSIC' && !CLASSIC_TEMPLATES.has(selectedTemplate)) return 'harvard';
  return selectedTemplate;
}

export default function PaywallGuard({ credits, accountPlan, selectedTemplate }: PaywallGuardProps) {
  const noCredits = credits <= 0;
  const blockedTemplate = !isTemplateAllowed(accountPlan, selectedTemplate);

  if (!noCredits && !blockedTemplate) return null;

  return (
    <section className="rounded-xl border border-brand/20 bg-brand/5 p-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-brand">Revise antes de exportar</h3>
      <p className="mt-2 text-sm text-foreground">
        Você pode continuar ajustando o preview. Para gerar o PDF final, use créditos disponíveis ou escolha um plano compatível com este modelo.
      </p>
      {noCredits && !blockedTemplate ? (
        <p className="mt-1 text-xs text-muted-foreground font-medium">
          (Seus créditos acabaram)
        </p>
      ) : null}
      {blockedTemplate ? (
        <p className="mt-1 text-xs text-muted-foreground font-medium">
          (Este modelo requer um plano superior)
        </p>
      ) : null}
      <Link
        href="/curriculos/planos"
        className="mt-3 inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-bold text-brand-foreground hover:opacity-90 transition-opacity"
      >
        Ver planos e créditos
      </Link>
    </section>
  );
}
