"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useState } from "react";
import { faqQuestions, faqVariantExtras } from "./config";

interface FaqSectionProps {
  variant?: string;
}

export default function FaqSection({ variant }: FaqSectionProps) {
  const extraQuestions = variant ? (faqVariantExtras[variant] ?? []) : [];
  const allQuestions = [...extraQuestions, ...faqQuestions];

  const [selectedQuestion, setSelectedQuestion] = useState(
    allQuestions[0]?.question ?? "",
  );

  return (
    <section id="faq" className="pb-10 pt-16 md:pb-12 md:pt-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="mb-12 text-center text-3xl font-semibold text-foreground md:text-5xl">
          Dúvidas frequentes
        </h2>
        <div className="w-full">
          <Accordion.Root
            type="single"
            collapsible
            value={selectedQuestion}
            onValueChange={(val) => setSelectedQuestion(val)}
            className="overflow-hidden rounded-lg border border-border bg-card px-4 py-2 sm:px-6"
          >
            {allQuestions.map((question) => (
              <Question
                key={question.question}
                question={question.question}
                answer={question.answer}
                selectedQuestion={selectedQuestion}
              />
            ))}
          </Accordion.Root>
        </div>
      </div>
    </section>
  );
}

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
