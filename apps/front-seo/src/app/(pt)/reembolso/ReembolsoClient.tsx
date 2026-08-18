"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { useSupportChannel } from "@/hooks/useSupportChannel";
import { getLocalizedInstitutionalHref } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

export default function ReembolsoClient() {
  const { t: i18nT, i18n } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = pathname.startsWith("/en") ? "en" : pathname.startsWith("/es") ? "es" : "pt";
  const t = (key: string) => i18n.getFixedT(routeLocale)(key, { defaultValue: i18nT(key) });
  const support = useSupportChannel(routeLocale);
  const termsHref = getLocalizedInstitutionalHref(pathname, "termos");

  return (
    <>
      {/* Header */}
      <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t("reembolso.title")}
      </h1>
      <p className="mb-10 text-sm text-muted-foreground">
        {t("reembolso.lastUpdated")}
      </p>

      {/* Guarantee Banner */}
      <div className="mb-10 rounded-xl border border-primary/20 bg-primary/5 px-6 py-5">
        <p className="text-base font-semibold text-foreground">
          {t("reembolso.bannerTitle")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("reembolso.bannerText")}
        </p>
      </div>

      {/* Content */}
      <div className="space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("reembolso.s1Title")}
          </h2>
          <p>
            {t("reembolso.s1TextPre")}{" "}
            <strong className="text-foreground">
              {t("reembolso.s1TextStrong")}
            </strong>{" "}
            {t("reembolso.s1TextPost")}
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("reembolso.s2Title")}
          </h2>
          <p>
            {t("reembolso.s2TextPre")}{" "}
            <a
              href={support.link}
              target={support.type === "whatsapp" ? "_blank" : undefined}
              rel={support.type === "whatsapp" ? "noopener noreferrer" : undefined}
              className="font-medium text-foreground underline transition-colors hover:text-brand"
            >
              {support.type === 'email' ? 'suporte@applin.com.br' : support.label}
            </a>{" "}
            {t("reembolso.s2TextPost")}
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("reembolso.s3Title")}
          </h2>
          <p>
            {t("reembolso.s3TextPre")}{" "}
            <strong className="text-foreground">
              {t("reembolso.s3TextStrong")}
            </strong>
            {t("reembolso.s3TextPost")}
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("reembolso.s4Title")}
          </h2>
          <p>
            {t("reembolso.s4TextPre")}{" "}
            <Link
              href={termsHref}
              className="font-medium text-foreground underline transition-colors hover:text-brand"
            >
              {t("reembolso.s4TextLink")}
            </Link>
            {t("reembolso.s4TextPost")}
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {t("reembolso.s5Title")}
          </h2>
          <p>
            {t("reembolso.s5Text")}{" "}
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
