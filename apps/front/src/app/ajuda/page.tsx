import type { Metadata } from "next";
import Link from "next/link";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Central de Ajuda | Applin",
  description: "Ajuda rápida para usar o Applin e tirar dúvidas frequentes.",
};

const faqs = [
  {
    question: "O que é a Applin e como ela funciona?",
    answer: "A Applin é um otimizador inteligente de currículos para sistemas de triagem automática (ATS - como Gupy, Kenoby, etc.). O sistema analisa o texto do seu currículo e a descrição da vaga alvo, identificando as palavras-chave necessárias e reestruturando o conteúdo em menos de 2 minutos para aumentar sua compatibilidade, sem alterar sua trajetória real.",
  },
  {
    question: "Preciso criar uma senha ou conta para usar?",
    answer: "Não. Para remover burocracias, criamos um sistema sem senha baseado no seu e-mail. Quando você inicia uma otimização, geramos uma chave de acesso segura enviada diretamente por e-mail. Assim, você pode retornar e editar seu currículo quando quiser sem precisar memorizar senhas.",
  },
  {
    question: "Por que parte do relatório e da análise aparece borrada?",
    answer: "A avaliação inicial do score de alinhamento e a prévia do currículo são gratuitas. As informações aprofundadas (como a lista de palavras-chave ausentes, correções sugeridas por seção e o download dos arquivos em PDF e DOCX editável) fazem parte do nosso pacote de liberação única (R$ 9,90 ou R$ 19,00 conforme a oferta), que é cobrado de forma única, sem assinaturas mensais.",
  },
  {
    question: "Como faço para baixar os arquivos após o pagamento?",
    answer: "A liberação é automática e acontece segundos após a confirmação do pagamento (via Pix ou Cartão) processado pelo Mercado Pago. Você poderá fazer o download diretamente na página do pedido e também receberá uma cópia dos links de download direto em seu e-mail cadastrado.",
  },
  {
    question: "Os links de download expiram?",
    answer: "Sim. Por questões de segurança dos seus dados pessoais, os links de download do seu currículo otimizado (PDF e DOCX) expiram em 7 dias após a compra. Se precisar reaver os arquivos após esse prazo, envie uma mensagem para o nosso suporte.",
  },
  {
    question: "Posso adaptar o mesmo currículo para mais de uma vaga?",
    answer: "Os sistemas ATS buscam termos muito específicos para cada posição. Um currículo com score 90% para 'Analista de Marketing' pode pontuar apenas 45% para 'Growth Hacker', mesmo na mesma empresa. O ideal é calibrar e gerar um arquivo customizado para cada vaga que você for se candidatar. Você pode iniciar uma nova adaptação a qualquer momento na nossa página inicial.",
  },
  {
    question: "Como funciona a garantia e política de reembolso?",
    answer: "Temos uma política de garantia incondicional de 7 dias. Se o currículo gerado ou a análise de compatibilidade não atenderem às suas expectativas, basta enviar um e-mail para suporte@applin.com.br solicitando o reembolso. O estorno é realizado de forma integral e sem burocracia na mesma forma de pagamento original.",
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
        <p className="mb-10 text-muted-foreground text-sm md:text-base">
          Tire suas dúvidas rápidas sobre como funciona o otimizador ATS da Applin, liberação de arquivos e termos.
        </p>

        <div className="space-y-4">
          {faqs.map((faq) => (
            <section key={faq.question} className="rounded-xl border border-border/50 bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-border">
              <h2 className="mb-2 text-base font-semibold text-foreground md:text-lg">{faq.question}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground md:text-base">{faq.answer}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-border/50 bg-muted/20 p-6 text-sm md:text-base text-muted-foreground">
          <p className="font-semibold text-foreground mb-1">Ainda com dúvidas?</p>
          Não encontrou a resposta para a sua dúvida? Fale diretamente com o nosso suporte técnico pelo e-mail{" "}
          <a href="mailto:suporte@applin.com.br" className="font-medium text-foreground underline transition-colors hover:text-brand">
            suporte@applin.com.br
          </a>
          . Respondemos em até 24 horas úteis. Se preferir, volte para{" "}
          <Link href="/canvas" className="font-medium text-foreground underline transition-colors hover:text-brand">
            iniciar no canvas
          </Link>
          .
        </div>
      </main>
      <Footer />
    </div>
  );
}
