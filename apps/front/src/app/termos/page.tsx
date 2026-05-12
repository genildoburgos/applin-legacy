import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Termos de Uso | Applin",
  description: "Termos e condições para uso da plataforma Applin.",
};

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          Termos de Uso
        </h1>
        <p className="mb-10 text-sm text-muted-foreground">
          Última atualização: 28 de abril de 2026
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">1. Aceitação</h2>
            <p>
              Ao utilizar o Applin, você concorda com estes termos e com as políticas aplicáveis da
              plataforma.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">2. Uso permitido</h2>
            <p>
              Você deve usar o serviço de forma lícita, sem violar direitos de terceiros ou comprometer
              a segurança da aplicação.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">3. Conta e acesso</h2>
            <p>
              Você é responsável pelas informações da conta e pela confidencialidade das credenciais de
              acesso.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">4. Limites e disponibilidade</h2>
            <p>
              A plataforma pode evoluir, ter manutenções e limites operacionais sem aviso prévio para
              preservar estabilidade e qualidade do serviço.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold text-foreground">5. Contato</h2>
            <p>
              Para questões sobre estes termos, envie e-mail para{" "}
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
