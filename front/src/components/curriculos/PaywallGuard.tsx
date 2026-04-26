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
    <section className="rounded-sm border border-amber-200 bg-amber-50 p-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-800">Exportação bloqueada</h3>
      {noCredits ? (
        <p className="mt-2 text-sm text-slate-700">
          Seus créditos acabaram. Recarregue para gerar o PDF final.
        </p>
      ) : null}
      {blockedTemplate ? (
        <p className="mt-2 text-sm text-slate-700">
          Seu plano atual não permite exportar no template selecionado.
        </p>
      ) : null}
      <Link
        href="/curriculos/planos"
        className="mt-3 inline-flex h-9 items-center rounded-sm bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
      >
        Ver planos e créditos
      </Link>
    </section>
  );
}
