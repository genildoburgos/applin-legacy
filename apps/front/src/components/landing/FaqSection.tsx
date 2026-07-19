"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { MinusCircle, PlusCircle } from "lucide-react";
import { faqVariantExtras } from "./config";
import { useMounted } from '@/hooks/useMounted';
import { useTranslation } from "react-i18next";

interface FaqSectionProps {
  variant?: string;
}

export default function FaqSection({ variant }: FaqSectionProps) {
  const { t } = useTranslation();
  const mounted = useMounted();

  const extraQuestions = variant ? (faqVariantExtras[variant] ?? []).map((item, idx) => ({
    question: t(`faq.variant.${variant}.q${idx}`, { defaultValue: item.question }),
    answer: t(`faq.variant.${variant}.a${idx}`, { defaultValue: item.answer }),
  })) : [];
  
  // Grouped by reading intent:
  // [1, 7, 11] Commitment/Free, Price/Single Payment, No-risk Refund
  // [8, 9, 4] Specific Content, IA Detection/ATS Definition, ATS Compatibility (Gupy, Kenoby)
  // [3, 2, 12] Controls (Editable before download), Formats (PDF/DOCX), Reusability (1 vaga = 1 currículo)
  const defaultQuestions = [1, 7, 11, 8, 9, 4, 3, 2, 12].map((num) => ({
    question: t(`faq.q${num}`),
    answer: t(`faq.a${num}`),
  }));

  const allQuestions = [...extraQuestions, ...defaultQuestions];

  if (!mounted) return null;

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
            className="w-full"
          >
            {allQuestions.map((item, index) => (
              <Question
                key={index}
                value={String(index)}
                question={item.question}
                answer={item.answer}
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
}

function Question({ value, question, answer }: QuestionProps) {
  return (
    <Accordion.Item
      value={value}
      className="border-b border-border/60 py-4 outline-none transition-all"
    >
      <Accordion.Header className="flex">
        <Accordion.Trigger className="group flex w-full items-center justify-between py-3 outline-none">
          <span
            className="text-left text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary group-data-[state=open]:text-primary md:text-lg"
          >
            {question}
          </span>
          <div
            className="ml-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground group-data-[state=open]:text-primary"
          >
            <MinusCircle className="h-5 w-5 hidden group-data-[state=open]:block" strokeWidth={1.5} aria-hidden="true" />
            <PlusCircle className="h-5 w-5 block group-data-[state=open]:hidden" strokeWidth={1.5} aria-hidden="true" />
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="overflow-hidden text-sm font-medium leading-relaxed text-muted-foreground outline-none data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down md:text-base">
        <div className="pb-4 pt-1">
          {answer}
        </div>
      </Accordion.Content>
    </Accordion.Item>
  );
}
