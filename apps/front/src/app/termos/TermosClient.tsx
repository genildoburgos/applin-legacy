"use client";

import { useMounted } from '@/hooks/useMounted';
import { useTranslation } from "react-i18next";
import { useSupportChannel } from "@/hooks/useSupportChannel";

export default function TermosClient() {
  const { t } = useTranslation();
  const support = useSupportChannel();
  const mounted = useMounted();

  if (!mounted) return null;

  return (
    <>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t("termos.title")}
      </h1>
      <p className="mb-10 text-sm text-muted-foreground">
        {t("termos.lastUpdated")}
      </p>

      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground md:text-base">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("termos.s1Title")}
          </h2>
          <p>{t("termos.s1Text")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("termos.s2Title")}
          </h2>
          <p>{t("termos.s2Text")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("termos.s3Title")}
          </h2>
          <p>{t("termos.s3Text")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("termos.s4Title")}
          </h2>
          <p>{t("termos.s4Text")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("termos.s5Title")}
          </h2>
          <p>
            {t("termos.s5Text")}{" "}
            <a
              href={support.link}
              target={support.type === "whatsapp" ? "_blank" : undefined}
              rel={support.type === "whatsapp" ? "noopener noreferrer" : undefined}
              className="font-medium text-foreground underline transition-colors hover:text-brand"
            >
              {support.type === 'email' ? 'suporte@applin.com.br' : support.label}
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
