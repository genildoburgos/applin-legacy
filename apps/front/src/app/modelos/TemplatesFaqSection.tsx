"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useState } from "react";

interface FAQItem {
  question: string;
  answer: string;
}

const templatesFaqQuestions: FAQItem[] = [
  {
    question: "Posso trocar de modelo depois de gerar meu currículo?",
    answer:
      "Sim. Você pode gerar o currículo com um modelo e, se preferir outro visual, trocar o template antes de baixar o PDF. O conteúdo é mantido.",
  },
  {
    question: "Qual modelo é melhor para passar no ATS?",
    answer:
      "Todos os modelos são compatíveis com sistemas ATS. Os modelos Harvard e Minimalist são os mais indicados para empresas com triagem automatizada rigorosa, por terem layout de coluna única e estrutura simples.",
  },
  {
    question: "Os modelos funcionam para qualquer área de atuação?",
    answer:
      "Sim. Os modelos são versáteis e funcionam para áreas como tecnologia, administração, marketing, engenharia, saúde e mais. Escolha com base no nível de formalidade da vaga.",
  },
  {
    question: "Preciso preencher tudo manualmente?",
    answer:
      "Não. A Applin gera o conteúdo do currículo automaticamente com base nas suas informações e na descrição da vaga. O modelo é apenas o visual aplicado ao resultado.",
  },
  {
    question: "Qual a diferença entre os modelos com sidebar e sem?",
    answer:
      "Modelos com sidebar (Professional, LinkedIn) organizam informações como contato e habilidades em uma coluna lateral, liberando mais espaço para experiências. Modelos sem sidebar (Harvard, Minimalist) são mais lineares e tradicionais.",
  },
  {
    question: "Os modelos são gratuitos?",
    answer:
      "Sim. Todos os modelos estão inclusos. Você não paga pelo template — o crédito é usado para gerar o conteúdo adaptado à vaga, independente do modelo escolhido.",
  },
  {
    question: "Posso usar o mesmo modelo para vagas diferentes?",
    answer:
      "Sim. Você pode usar o mesmo modelo em todas as suas candidaturas. O que muda é o conteúdo gerado para cada vaga, não o visual.",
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

export default function TemplatesFaqSection() {
  const [selectedQuestion, setSelectedQuestion] = useState(
    templatesFaqQuestions[0]?.question ?? "",
  );

  return (
    <section className="mt-16 pb-4">
      <h2 className="mb-8 text-center text-2xl font-semibold text-foreground md:text-3xl">
        Dúvidas sobre os modelos
      </h2>
      <div className="w-full">
        <Accordion.Root
          type="single"
          collapsible
          value={selectedQuestion}
          onValueChange={(val) => setSelectedQuestion(val)}
          className="overflow-hidden rounded-lg border border-border bg-card px-6 py-2"
        >
          {templatesFaqQuestions.map((item) => (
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
