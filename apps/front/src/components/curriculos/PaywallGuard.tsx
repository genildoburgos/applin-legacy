'use client';

export const ALL_TEMPLATES = [
  'harvard',
  'minimalist',
  'professional',
  'linkedin',
  'modern',
] as const;

export function canExportTemplateForUser(selectedTemplate: string): boolean {
  return typeof selectedTemplate === 'string' && selectedTemplate.length > 0;
}

export function resolveExportTemplate(selectedTemplate: string): string {
  return canExportTemplateForUser(selectedTemplate) ? selectedTemplate : 'harvard';
}

export default function PaywallGuard() {
  return (
    <section className="rounded-xl border border-brand/20 bg-brand/5 p-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-brand">
        Revise antes de exportar
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-foreground/90">
        Este curriculo foi otimizado pela IA. Voce pode revisar e editar tudo antes da exportacao final.
      </p>
    </section>
  );
}
