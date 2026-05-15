import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, MessageCircle, Clock, AlertTriangle } from "lucide-react";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Política de Reembolso | Applin",
  description:
    "Conheça a política de reembolso do Applin. Garantia de 7 dias para todas as compras de pacotes de créditos.",
};

export default function ReembolsoPage() {
  const whatsappRefundUrl = `${SUPPORT_WHATSAPP_URL}?text=${encodeURIComponent(
    "Olá! Gostaria de solicitar um reembolso referente à minha compra no Applin."
  )}`;

  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        {/* Header */}
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          Política de Reembolso
        </h1>
        <p className="mb-10 text-sm text-muted-foreground">
          Última atualização: 15 de maio de 2026
        </p>

        {/* Guarantee Banner */}
        <div className="mb-10 flex flex-col items-start gap-4 rounded-xl border border-primary/30 bg-primary/5 p-6 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-base font-semibold text-foreground">
              Garantia de 7 dias
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Se o serviço não funcionar como esperado, você pode solicitar o reembolso total dentro de 7 dias
              corridos após a compra. Sem burocracia, sem complicação.
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              1. Nossa garantia
            </h2>
            <p>
              O Applin oferece uma garantia incondicional de <strong className="text-foreground">7 dias corridos</strong> a
              partir da data de cada compra. Se por qualquer motivo o serviço não atender suas expectativas
              ou não funcionar como esperado, você tem o direito de solicitar a devolução integral do valor
              pago pelo pacote.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              2. Condições para reembolso
            </h2>
            <ul className="mt-3 space-y-3">
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Prazo:</strong> a solicitação deve ser feita dentro de 7 dias corridos após
                  a data da compra do pacote.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>
                  <strong className="text-foreground">Créditos utilizados:</strong> créditos já consumidos para gerar currículos
                  não são elegíveis para reembolso. O reembolso se aplica ao valor correspondente aos créditos
                  não utilizados do pacote.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  <strong className="text-foreground">Frequência:</strong> cada conta tem direito a 1 (um) reembolso. Isso garante
                  o uso justo do benefício para todos os usuários.
                </span>
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              3. Como solicitar o reembolso
            </h2>
            <p className="mb-4">
              Para solicitar seu reembolso, entre em contato com nosso suporte via WhatsApp. Basta clicar
              no botão abaixo e informar o e-mail da conta e o motivo do pedido. Responderemos em até
              24 horas úteis.
            </p>

            <a
              href={whatsappRefundUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-lg bg-[#25D366] px-6 text-sm font-bold uppercase tracking-wide text-white shadow-sm transition-all hover:bg-[#20BD5A] hover:shadow-md"
            >
              <MessageCircle className="h-5 w-5" />
              Solicitar reembolso via WhatsApp
            </a>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              4. Prazo de processamento
            </h2>
            <p>
              Após aprovado, o reembolso será processado em até <strong className="text-foreground">5 dias úteis</strong>,
              dependendo do método de pagamento original (cartão de crédito, Pix ou boleto). O valor será
              devolvido pela mesma forma de pagamento utilizada na compra.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              5. Casos não cobertos
            </h2>
            <p>
              Esta política não cobre casos de uso indevido da plataforma, violação dos{" "}
              <Link href="/termos" className="font-medium text-foreground underline transition-colors hover:text-primary">
                Termos de Uso
              </Link>
              , ou tentativas de fraude. Nos reservamos o direito de recusar pedidos que configurem abuso
              do benefício.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">
              6. Dúvidas adicionais
            </h2>
            <p>
              Para qualquer outra questão sobre reembolso ou cobrança, entre em contato pelo{" "}
              <a
                href={SUPPORT_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline transition-colors hover:text-primary"
              >
                WhatsApp
              </a>{" "}
              ou pelo e-mail{" "}
              <a
                href="mailto:suporte@applin.com.br"
                className="font-medium text-foreground underline transition-colors hover:text-primary"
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
