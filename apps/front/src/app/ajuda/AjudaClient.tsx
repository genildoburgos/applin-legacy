"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { useSupportChannel } from "@/hooks/useSupportChannel";

export default function AjudaClient() {
  const { t } = useTranslation();
  const support = useSupportChannel();

  const faqs = t("ajuda.faq", { returnObjects: true }) as Array<{
    question: string;
    answer: string;
  }>;

  return (
    <>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t("ajuda.title")}
      </h1>
      <p className="mb-10 text-muted-foreground text-sm md:text-base">
        {t("ajuda.subtitle")}
      </p>

      <div className="space-y-4">
        {faqs.map((faq) => (
          <section
            key={faq.question}
            className="rounded-xl border border-border/50 bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-border"
          >
            <h2 className="mb-2 text-base font-semibold text-foreground md:text-lg">
              {faq.question}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
              {faq.answer}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-border/50 bg-muted/20 p-6 text-sm md:text-base text-muted-foreground">
        <p className="font-semibold text-foreground mb-1">
          {t("ajuda.stillNeedHelp")}
        </p>
        {t("ajuda.stillNeedHelpText")}{" "}
        <a
          href={support.link}
          target={support.type === "whatsapp" ? "_blank" : undefined}
          rel={support.type === "whatsapp" ? "noopener noreferrer" : undefined}
          className="font-medium text-foreground underline transition-colors hover:text-brand"
        >
          {support.type === 'email' ? 'suporte@applin.com.br' : support.label}
        </a>
        {t("ajuda.replyTime")}{" "}
        <Link
          href="/canvas"
          className="font-medium text-foreground underline transition-colors hover:text-brand"
        >
          {t("ajuda.canvasLink")}
        </Link>
        .
      </div>
    </>
  );
}
