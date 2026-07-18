"use client";

import { useTranslation, Trans } from "react-i18next";
import LandingPageClient from "./LandingPageClient";

export default function CurriculoComIaClient() {
  const { t } = useTranslation();

  return (
    <LandingPageClient
      title={
        <>
          {t("curriculoComIa.titlePrefix")} <br className="hidden lg:block" />
          <span className="bg-linear-to-r from-primary to-amber-500 bg-clip-text text-transparent drop-shadow-sm">
            {t("curriculoComIa.titleHighlight")}
          </span>
        </>
      }
      subtitle={
        <Trans
          i18nKey="curriculoComIa.subtitle"
          components={[
            <span key="0" className="text-primary font-semibold" />,
          ]}
        />
      }
      ctaHelper={t("curriculoComIa.ctaHelper")}
    />
  );
}
