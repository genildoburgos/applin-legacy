"use client";

import { SafeTrans } from "@/components/common/SafeTrans";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import LandingPageClient from "./LandingPageClient";

interface CurriculoComIaClientProps {
  children?: React.ReactNode;
}

export default function CurriculoComIaClient({ children }: CurriculoComIaClientProps) {
  const { t } = useSafeTranslation();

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
        <SafeTrans
          i18nKey="curriculoComIa.subtitle"
          components={[
            <span key="0" className="text-primary font-semibold" />,
          ]}
        />
      }
      ctaHelper={t("curriculoComIa.ctaHelper")}
    >
      {children}
    </LandingPageClient>
  );
}
