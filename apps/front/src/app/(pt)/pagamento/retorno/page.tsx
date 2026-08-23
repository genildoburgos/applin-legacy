import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, Mail } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

export const metadata: Metadata = {
  title: 'Pagamento recebido | Applin',
  description: 'Orientações sobre a entrega dos materiais contratados.',
  robots: { index: false, follow: false },
};

export default function PaymentReturnPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:py-16">
      <div className="mx-auto max-w-lg">
        <Link href="/servicos" aria-label="Voltar para serviços">
          <Logo variant="applin" locale="pt" className="mx-auto h-9 w-auto text-foreground" />
        </Link>
        <section className="mt-10 rounded-3xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-10">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
          <h1 className="mt-5 text-2xl font-black tracking-tight">Recebemos seu retorno do pagamento</h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Seus materiais serão preparados após a confirmação do pagamento. Não é necessário permanecer nesta página: acompanhe sua caixa de entrada.
          </p>
          <div className="mt-6 rounded-2xl bg-muted/50 p-4 text-left text-sm leading-relaxed">
            <p className="flex items-start gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span>Enviaremos a confirmação e os links de acesso para o e-mail usado no formulário.</span></p>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/app" className="inline-flex h-11 items-center justify-center rounded-xl bg-foreground px-5 text-sm font-bold text-background">Acessar meus materiais</Link>
            <Link href="/servicos" className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-5 text-sm font-bold">Voltar para serviços</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
