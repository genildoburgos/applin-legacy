"use client";

import { usePathname } from "next/navigation";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { useSupportChannel } from "@/hooks/useSupportChannel";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

export default function TermosClient() {
  const { t: safeT, i18n } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = pathname.startsWith("/en") ? "en" : pathname.startsWith("/es") ? "es" : "pt";
  const t = (key: string) => i18n.getFixedT(routeLocale)(key, { defaultValue: safeT(key) });
  const support = useSupportChannel(routeLocale);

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
