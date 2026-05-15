"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useState } from "react";

interface FAQItem {
  question: string;
  answer: string;
}

const pricingFaqQuestions: FAQItem[] = [
  {
    question: "Os créditos expiram?",
    answer:
      "Sim. Todos os pacotes têm validade de 30 dias a partir da data da compra. Isso garante que você use os créditos enquanto está ativamente aplicando para vagas.",
  },
  {
    question: "Preciso criar conta para comprar?",
    answer:
      "Sim. Você precisa de uma conta para que os créditos fiquem vinculados ao seu perfil e para acessar os currículos gerados a qualquer momento.",
  },
  {
    question: "Qual a diferença entre os pacotes?",
    answer:
      "A diferença é a quantidade de créditos e o custo por currículo. Pacotes maiores oferecem um preço unitário menor, ideal para quem está aplicando para várias vagas ao mesmo tempo.",
  },
  {
    question: "Posso comprar mais de um pacote?",
    answer:
      "Sim. Os créditos são cumulativos. Se você comprar um pacote de 3 e depois um de 5, terá 8 créditos disponíveis. A validade segue a data de cada compra individualmente.",
  },
  {
    question: "O que acontece depois que eu compro?",
    answer:
      "Os créditos são liberados imediatamente após a confirmação do pagamento. Você pode começar a gerar currículos adaptados na hora, colando a descrição da vaga desejada.",
  },
  {
    question: "Existe assinatura ou cobrança recorrente?",
    answer:
      "Não. Todos os pacotes são compras únicas. Você paga uma vez e usa os créditos. Sem surpresas na fatura, sem renovação automática.",
  },
  {
    question: "Posso editar o currículo antes de baixar?",
    answer:
      "Sim. Após a geração, você pode revisar, editar textos e ajustar detalhes antes de exportar o PDF final. O crédito é consumido na geração, não no download.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "Aceitamos cartão de crédito, débito, Pix e boleto via Mercado Pago. O processamento é seguro e os créditos são liberados assim que o pagamento é confirmado.",
  },
  {
    question: "Posso pedir reembolso?",
    answer:
      "Sim. Oferecemos garantia de 7 dias. Se o serviço não funcionar como esperado, você pode solicitar o reembolso total dos créditos não utilizados via WhatsApp. Consulte nossa Política de Reembolso para mais detalhes.",
  },
  {
    question: "E se eu não gostar do currículo gerado?",
    answer:
      "Você pode editar o resultado antes de baixar. A Applin gera uma versão otimizada com base nas suas informações e na vaga, mas a revisão final é sempre sua.",
  },
  {
    question: "Um crédito gera quantos currículos?",
    answer:
      "Cada crédito gera 1 currículo adaptado para 1 vaga específica. Se quiser aplicar para 5 vagas diferentes, precisará de 5 créditos.",
  },
];

interface QuestionProps {
  question: string;
  answer: string;
  selectedQuestion: string;
}

function Question({ question, answer, selectedQuestion }: QuestionProps) {
  const isOpen = selectedQuestion === question;

  return (
    <Accordion.Item
      value={question}
      className="border-b border-border py-5 outline-none last:border-b-0"
    >
      <Accordion.Header className="flex">
        <Accordion.Trigger className="group flex w-full items-center justify-between outline-none">
          <span
            className={`text-left font-semibold transition-colors ${
              isOpen
                ? "text-primary"
                : "text-foreground group-hover:text-primary"
            }`}
          >
            {question}
          </span>
          <div
            className={`ml-4 shrink-0 transition-colors ${
              isOpen
                ? "text-primary"
                : "text-muted-foreground group-hover:text-foreground"
            }`}
          >
            {isOpen ? (
              <MinusCircle className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="mt-3 text-sm font-medium leading-relaxed text-muted-foreground outline-none">
        {answer}
      </Accordion.Content>
    </Accordion.Item>
  );
}

export default function PricingFaqSection() {
  const [selectedQuestion, setSelectedQuestion] = useState(
    pricingFaqQuestions[0]?.question ?? "",
  );

  return (
    <section className="mt-16 pb-4">
      <h2 className="mb-8 text-center text-2xl font-semibold text-foreground md:text-3xl">
        Perguntas frequentes sobre os pacotes
      </h2>
      <div className="w-full">
        <Accordion.Root
          type="single"
          collapsible
          value={selectedQuestion}
          onValueChange={(val) => setSelectedQuestion(val)}
          className="overflow-hidden rounded-lg border border-border bg-card px-6 py-2"
        >
          {pricingFaqQuestions.map((item) => (
            <Question
              key={item.question}
              question={item.question}
              answer={item.answer}
              selectedQuestion={selectedQuestion}
            />
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
