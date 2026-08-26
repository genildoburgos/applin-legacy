"use client";

import Link from "next/link";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";

export default function AjudaClient() {
  const { t: i18nT, i18n } = useSafeTranslation();
  const t = i18n.getFixedT("pt");

  const faqs = t("ajuda.faq", { returnObjects: true, defaultValue: i18nT("ajuda.faq", { returnObjects: true }) }) as unknown as Array<{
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
          href={SUPPORT_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground underline transition-colors hover:text-brand"
        >
          WhatsApp
        </a>
        {t("ajuda.replyTime")}{" "}
        <Link
          href="/"
          className="font-medium text-foreground underline transition-colors hover:text-brand"
        >
          {t("ajuda.canvasLink")}
        </Link>
        .
      </div>
    </>
  );
}
