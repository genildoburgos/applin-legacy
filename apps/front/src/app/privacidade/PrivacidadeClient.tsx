"use client";

import { useMounted } from '@/hooks/useMounted';
import { useTranslation } from "react-i18next";
import { useSupportChannel } from "@/hooks/useSupportChannel";

export default function PrivacidadeClient() {
  const { t } = useTranslation();
  const support = useSupportChannel();
  const mounted = useMounted();

  if (!mounted) return null;

  return (
    <>
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t("privacidade.title")}
      </h1>
      <p className="mb-10 text-sm text-muted-foreground">
        {t("privacidade.lastUpdated")}
      </p>

      <div className="space-y-6 text-sm leading-relaxed text-muted-foreground md:text-base">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("privacidade.s1Title")}
          </h2>
          <p>{t("privacidade.s1Text")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("privacidade.s2Title")}
          </h2>
          <p className="mb-3">{t("privacidade.s2Intro")}</p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>
              <strong>{t("privacidade.s2Li1Strong")}</strong>
              {t("privacidade.s2Li1")}
            </li>
            <li>
              <strong>{t("privacidade.s2Li2Strong")}</strong>
              {t("privacidade.s2Li2")}
            </li>
            <li>
              <strong>{t("privacidade.s2Li3Strong")}</strong>
              {t("privacidade.s2Li3")}
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("privacidade.s3Title")}
          </h2>
          <p>{t("privacidade.s3Text")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("privacidade.s4Title")}
          </h2>
          <p>{t("privacidade.s4Text")}</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("privacidade.s5Title")}
          </h2>
          <p>
            {t("privacidade.s5Text")}{" "}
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
