import type { Metadata } from "next";
import Link from "next/link";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Central de Ajuda | Applin",
  description: "Ajuda rÃ¡pida para usar o Applin e tirar dÃºvidas frequentes.",
};

const faqs = [
  {
    question: "Como gero um currÃ­culo otimizado?",
    answer: "Acesse a pÃ¡gina de currÃ­culos, preencha os dados e envie a vaga de referÃªncia para a adaptaÃ§Ã£o.",
  },
  {
    question: "Posso editar depois de gerar?",
    answer: "Sim. VocÃª pode revisar e ajustar os conteÃºdos antes de usar a versÃ£o final.",
  },
  {
    question: "Posso usar sem conta?",
    answer:
      "Sim. O fluxo principal funciona sem conta: gere no canvas, visualize e pague apenas se quiser baixar os arquivos.",
  },
];

export default function AjudaPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          Central de Ajuda
        </h1>
        <p className="mb-10 text-muted-foreground">
          Respostas rÃ¡pidas para as dÃºvidas mais comuns.
        </p>

        <div className="space-y-4">
          {faqs.map((faq) => (
            <section key={faq.question} className="rounded-lg border border-border/60 bg-card p-5">
              <h2 className="mb-2 text-base font-semibold text-foreground">{faq.question}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-lg border border-border/60 bg-muted/30 p-5 text-sm text-muted-foreground">
          NÃ£o encontrou o que precisava? Fale com o suporte em{" "}
          <a href="mailto:suporte@applin.com.br" className="font-medium text-foreground underline transition-colors hover:text-brand">
            suporte@applin.com.br
          </a>{" "}
          ou volte para{" "}
          <Link href="/canvas" className="font-medium text-foreground underline transition-colors hover:text-brand">iniciar no canvas</Link>
          .
        </div>
      </main>
      <Footer />
    </div>
  );
}

