'use client';

interface PaywallGuardProps {
  credits: number;
}

export function resolveExportTemplate(selectedTemplate: string): string {
  return selectedTemplate;
}

export default function PaywallGuard({ }: PaywallGuardProps) {
  return (
    <section className="rounded-xl border border-brand/20 bg-brand/5 p-4">
      <h3 className="text-sm font-bold uppercase tracking-wider text-brand">
        Revise antes de exportar
      </h3>
      <p className="mt-2 text-sm text-foreground/90 leading-relaxed">
        Este currículo foi otimizado pela IA. Você pode revisar, editar e exportar o PDF quando quiser.
      </p>
    </section>
  );
}
