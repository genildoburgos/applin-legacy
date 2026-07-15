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
  const extraQuestions = variant ? (faqVariantExtras[variant] ?? []).map((item, idx) => ({
    question: t(`faq.variant.${variant}.q${idx}`, { defaultValue: item.question }),
    answer: t(`faq.variant.${variant}.a${idx}`, { defaultValue: item.answer }),
  })) : [];
  
  // Re-map default questions dynamically via locales (faq.q1 to faq.q6 and faq.a1 to faq.a6)
  const defaultQuestions = [1, 6, 2, 3, 4, 5].map((num) => ({
    question: t(`faq.q${num}`),
    answer: t(`faq.a${num}`),
  }));

  const allQuestions = [...extraQuestions, ...defaultQuestions];

  const [selectedIndex, setSelectedIndex] = useState("");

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
            className="w-full"
          >
            {allQuestions.map((item, index) => (
              <Question
                key={index}
                value={String(index)}
                question={item.question}
                answer={item.answer}
                isOpen={selectedIndex === String(index)}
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
  isOpen: boolean;
}

function Question({ value, question, answer, isOpen }: QuestionProps) {
  return (
    <Accordion.Item
      value={value}
      className="border-b border-border/60 py-4 outline-none transition-all"
    >
      <Accordion.Header className="flex">
        <Accordion.Trigger className="group flex w-full items-center justify-between py-3 outline-none">
          <span
            className={`text-left text-base font-semibold tracking-tight transition-colors md:text-lg ${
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
              <MinusCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <PlusCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            )}
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="pb-4 pt-1 text-sm font-medium leading-relaxed text-muted-foreground outline-none md:text-base">
        {answer}
      </Accordion.Content>
    </Accordion.Item>
  );
}
