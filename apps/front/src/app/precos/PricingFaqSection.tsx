"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useState } from "react";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

interface FAQItem {
  question: string;
  answer: string;
}

const pricingFaqQuestions: FAQItem[] = [
  {
    question: "Como funciona a validade dos arquivos?",
    answer:
      "Os links para download do PDF e DOCX enviados para seu e-mail ficam ativos por 7 dias. Recomendamos baixar e salvar os arquivos em seu computador ou celular assim que recebê-los.",
  },
  {
    question: "Preciso criar uma conta ou login?",
    answer:
      "Não! O Applin opera em modelo transacional puro. Você pode fazer a otimização e ver o preview sem precisar criar conta ou memorizar senhas. Suas gerações ficam seguras e associadas apenas ao e-mail informado por você.",
  },
  {
    question: "Como funciona a cobrança?",
    answer:
      "Não há assinaturas mensais ou cobranças escondidas. Você faz a otimização de forma totalmente gratuita e visualiza o resultado. Cobramos uma taxa única de " + MICRO_SAAS_PRICE_LABEL + " apenas se decidir baixar os arquivos completos.",
  },
  {
    question: "Posso editar o currículo antes de baixar?",
    answer:
      "Sim. Você vê o preview em tempo real no nosso editor interativo, onde pode fazer ajustes manuais e corrigir informações antes de efetuar o pagamento do download.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "Aceitamos Pix e Cartão de Crédito processados com total segurança via Mercado Pago. O pagamento por Pix é confirmado na hora e libera os arquivos instantaneamente.",
  },
  {
    question: "Posso pedir reembolso?",
    answer:
      "Sim. Oferecemos garantia incondicional de 7 dias. Se houver algum problema de recebimento ou se você não estiver satisfeito com o resultado da otimização, fale conosco no WhatsApp e faremos o estorno integral do valor pago.",
  },
  {
    question: "Quantos currículos posso otimizar?",
    answer:
      "Você pode gerar a otimização e ver o preview de quantos currículos quiser. A taxa única de " + MICRO_SAAS_PRICE_LABEL + " aplica-se para cada currículo individual que decidir baixar.",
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
        Perguntas frequentes sobre os preços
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
