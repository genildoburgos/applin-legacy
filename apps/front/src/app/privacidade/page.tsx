import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Política de Privacidade | Applin",
  description: "Saiba como o Applin coleta, usa e protege seus dados.",
};

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          Política de Privacidade
        </h1>
        <p className="mb-10 text-sm text-muted-foreground">
          Última atualização: 28 de abril de 2026
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">1. Coleta de dados</h2>
            <p>
              Coletamos dados informados por você durante o uso da plataforma, como dados de conta,
              currículo e preferências de uso.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">2. Uso das informações e Comunicação</h2>
            <p className="mb-3">
              Usamos esses dados para autenticação, geração de currículos, melhoria da experiência e
              suporte técnico. Ao utilizar o Applin, você concorda com o envio de e-mails nas seguintes categorias:
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Transacionais:</strong> Entrega dos arquivos gerados (PDF/DOCX) e atualizações sobre o seu pedido.</li>
              <li><strong>Marketing e Recuperação:</strong> E-mails informativos sobre a análise do currículo, com descadastro (opt-out) garantido a qualquer momento.</li>
              <li><strong>Pós-compra e Qualidade:</strong> Pesquisa de satisfação (NPS), feedbacks e reengajamento para novas vagas.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">3. Compartilhamento</h2>
            <p>
              Não vendemos seus dados pessoais. Compartilhamentos ocorrem apenas quando necessários
              para operação do serviço ou obrigação legal.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">4. Segurança</h2>
            <p>
              Aplicamos medidas técnicas e organizacionais para proteger suas informações contra
              acessos não autorizados e uso indevido.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">5. Contato</h2>
            <p>
              Para dúvidas sobre privacidade, entre em contato pelo e-mail{" "}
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
