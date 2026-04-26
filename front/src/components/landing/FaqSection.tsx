"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { useState } from "react";
import { faqQuestions } from "./config";

const PlusIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="8" y1="12" x2="16" y2="12" />
    <line x1="12" y1="8" x2="12" y2="16" />
  </svg>
);

const MinusIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </svg>
);

export default function FaqSection() {
  const [selectedQuestion, setSelectedQuestion] = useState("");

  return (
    <div id="faq" className="border-t border-border py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="mb-12 text-center text-3xl font-semibold text-foreground md:text-5xl">
          Perguntas Frequentes
        </h2>
        <div className="w-full flex flex-col">
          <Accordion.Root
            type="single"
            collapsible
            value={selectedQuestion}
            onValueChange={(val) => setSelectedQuestion(val)}
          >
            {faqQuestions.map((question) => (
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
    </div>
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
      className="border-b border-border py-5 outline-none"
    >
      <Accordion.Header className="flex">
        <Accordion.Trigger
          className="w-full flex items-center justify-between outline-none group"
        >
          <span className={`text-left font-semibold transition-colors ${isOpen ? 'text-brand' : 'text-foreground group-hover:text-brand'}`}>
            {question}
          </span>
          <div className={`ml-4 flex-shrink-0 transition-colors ${isOpen ? 'text-brand' : 'text-muted-foreground group-hover:text-foreground'}`}>
            {isOpen ? <MinusIcon className="w-5 h-5" /> : <PlusIcon className="w-5 h-5" />}
          </div>
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="mt-3 text-sm font-medium leading-relaxed text-muted-foreground outline-none">
        {answer}
      </Accordion.Content>
    </Accordion.Item>
  );
}
