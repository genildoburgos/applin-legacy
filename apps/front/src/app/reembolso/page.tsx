import type { Metadata } from "next";
import Link from "next/link";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Política de Reembolso | Applin",
  description:
    "Conheça a política de reembolso do Applin. Garantia incondicional de 7 dias para todas as compras de otimização de currículo.",
};

export default function ReembolsoPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        {/* Header */}
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          Política de Reembolso
        </h1>
        <p className="mb-10 text-sm text-muted-foreground">
          Última atualização: 4 de julho de 2026
        </p>

        {/* Guarantee Banner */}
        <div className="mb-10 rounded-xl border border-primary/20 bg-primary/5 px-6 py-5">
          <p className="text-base font-semibold text-foreground">
            Garantia incondicional de 7 dias
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Se o currículo gerado ou a análise de compatibilidade não atenderem às suas expectativas, você pode solicitar o reembolso total do valor pago dentro de 7 dias corridos após a compra. Sem burocracia.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              1. Nossa garantia
            </h2>
            <p>
              O Applin oferece uma garantia incondicional de <strong className="text-foreground">7 dias corridos</strong> a
              partir da data da compra da otimização. Se por qualquer motivo o serviço não atender às suas expectativas
              ou não funcionar como esperado, você tem o direito de solicitar a devolução integral do valor pago.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              2. Como solicitar o reembolso
            </h2>
            <p>
              Para solicitar seu reembolso, basta enviar um e-mail para{" "}
              <a
                href="mailto:suporte@applin.com.br"
                className="font-medium text-foreground underline transition-colors hover:text-brand"
              >
                suporte@applin.com.br
              </a>{" "}
              informando o e-mail utilizado na compra e, se possível, o ID da transação ou o comprovante do pagamento. Responderemos em até 24 horas úteis.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              3. Prazo de processamento
            </h2>
            <p>
              Após a aprovação do reembolso, o valor será processado e devolvido em até <strong className="text-foreground">5 dias úteis</strong>. O estorno será efetuado diretamente na mesma forma de pagamento utilizada na compra (Pix ou Cartão de Crédito).
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              4. Casos não cobertos
            </h2>
            <p>
              Esta política não cobre casos de uso indevido da plataforma, violação dos{" "}
              <Link href="/termos" className="font-medium text-foreground underline transition-colors hover:text-brand">
                Termos de Uso
              </Link>
              , ou tentativas comprovadas de fraude. Nos reservamos o direito de recusar pedidos que configurem abuso do benefício.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              5. Contato e dúvidas
            </h2>
            <p>
              Para qualquer outra questão sobre reembolso ou cobrança, entre em contato diretamente pelo e-mail{" "}
              <a
                href="mailto:suporte@applin.com.br"
                className="font-medium text-foreground underline transition-colors hover:text-brand"
              >
                suporte@applin.com.br
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
