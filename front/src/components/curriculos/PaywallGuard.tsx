'use client';

import Link from 'next/link';

interface PaywallGuardProps {
  credits: number;
  selectedTemplate: string;
}

function isTemplateAllowed(_template: string): boolean {
  return true;
}

export function resolveExportTemplate(selectedTemplate: string): string {
  return selectedTemplate;
}

export default function PaywallGuard({ credits, selectedTemplate }: PaywallGuardProps) {
  const noCredits = credits <= 0;
  const blockedTemplate = !isTemplateAllowed(selectedTemplate);

  if (!noCredits && !blockedTemplate) return null;

  return (
    <section className="rounded-xl border border-brand/20 bg-brand/5 p-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-brand">Revise antes de exportar</h3>
      <p className="mt-2 text-sm text-foreground">
        Você pode continuar ajustando o preview. Para gerar o PDF final, use créditos disponíveis.
      </p>
      {noCredits && !blockedTemplate ? (
        <p className="mt-1 text-xs text-muted-foreground font-medium">
          (Seus créditos acabaram)
        </p>
      ) : null}
      <Link
        href="/app"
        className="mt-3 inline-flex h-9 items-center rounded-lg bg-brand px-4 text-sm font-bold text-brand-foreground hover:opacity-90 transition-opacity"
      >
        Voltar para o app
      </Link>
    </section>
  );
}
