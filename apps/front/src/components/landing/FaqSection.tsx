"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { MinusCircle, PlusCircle } from "lucide-react";
import { useState } from "react";
import { faqVariantExtras } from "./config";
import { useTranslation } from "react-i18next";

interface FaqSectionProps {
  variant?: string;
}

export default function FaqSection({ variant }: FaqSectionProps) {
  const { t } = useTranslation();
  const extraQuestions = variant ? (faqVariantExtras[variant] ?? []) : [];
  
  // Re-map default questions dynamically via locales (faq.q1 to faq.q5 and faq.a1 to faq.a5)
  const defaultQuestions = [1, 2, 3, 4, 5].map((num) => ({
    question: t(`faq.q${num}`),
    answer: t(`faq.a${num}`),
  }));

  const allQuestions = [...extraQuestions, ...defaultQuestions];

  const [selectedIndex, setSelectedIndex] = useState("0");

  return (
    <section id="faq" className="py-20 md:py-28 bg-background">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="mb-4 text-center text-3xl font-extrabold tracking-tighter text-foreground md:text-5xl">
          {t('faq.title')}{' '}
          <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent">{t('faq.titleHighlight')}</span>
        </h2>
        <p className="mb-12 text-center text-base leading-relaxed text-muted-foreground md:text-lg">
          {t('faq.subtitle')}
        </p>
        <div className="w-full">
          <Accordion.Root
            type="single"
            collapsible
            value={selectedIndex}
            onValueChange={(val) => setSelectedIndex(val)}
            className="space-y-4"
          >
            {allQuestions.map((item, index) => (
              <Question
                key={index}
                value={String(index)}
                question={item.question}
                answer={item.answer}
                selectedIndex={selectedIndex}
              />
            ))}
          </Accordion.Root>
        </div>
      </div>
    </section>
  );
}

interface QuestionProps {
  value: string;
  question: string;
  answer: string;
  selectedIndex: string;
}

function Question({ value, question, answer, selectedIndex }: QuestionProps) {
  const isOpen = selectedIndex === value;

  return (
    <Accordion.Item
      value={value}
      className="rounded-lg border border-border bg-card px-5 py-5 outline-none shadow-sm transition-all hover:border-primary/30"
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
