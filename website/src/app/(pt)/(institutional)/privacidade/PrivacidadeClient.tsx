"use client";

import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { SUPPORT_WHATSAPP_URL } from "@/lib/constants";

export default function PrivacidadeClient() {
  const { t: safeT, i18n } = useSafeTranslation();
  const t = (key: string) => i18n.getFixedT("pt")(key, { defaultValue: safeT(key) });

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
              href={SUPPORT_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline transition-colors hover:text-brand"
            >
              WhatsApp
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
