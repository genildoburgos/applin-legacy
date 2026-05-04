'use client';

interface PaywallGuardProps {
  credits: number;
  isPaidUser: boolean | null;
}

export const ALL_TEMPLATES = ['harvard', 'linkedin', 'modern'] as const;
export const FREE_EXPORT_TEMPLATE = 'harvard' as const;

export function canUsePremiumTemplates(isPaidUser: boolean | null): boolean {
  return isPaidUser === true;
}

export function canExportTemplateForUser(
  selectedTemplate: string,
  isPaidUser: boolean | null,
): boolean {
  if (canUsePremiumTemplates(isPaidUser)) return true;
  return selectedTemplate === FREE_EXPORT_TEMPLATE;
}

export function resolveExportTemplate(
  selectedTemplate: string,
  isPaidUser: boolean | null,
): string {
  return canExportTemplateForUser(selectedTemplate, isPaidUser)
    ? selectedTemplate
    : FREE_EXPORT_TEMPLATE;
}

export default function PaywallGuard({ isPaidUser }: PaywallGuardProps) {
  return (
    <section className="rounded-xl border border-brand/20 bg-brand/5 p-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-brand">
        Revise antes de exportar
      </h3>
      <p className="mt-2 text-sm text-foreground/90 leading-relaxed">
        Este currículo foi otimizado pela IA. Você pode revisar e editar tudo antes da exportação final.
      </p>
      {!canUsePremiumTemplates(isPaidUser) ? (
        <p className="mt-2 text-xs font-medium text-foreground/75">
          Você pode visualizar todos os modelos no preview. No plano free, a exportação em PDF é liberada apenas no
          modelo Harvard. Desbloqueie todos os modelos ao comprar créditos.
        </p>
      ) : null}
    </section>
  );
}
