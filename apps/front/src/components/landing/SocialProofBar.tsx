"use client";

import { useTranslation } from "react-i18next";
import { socialProofContent } from "./config";

const companyStyles: Record<string, string> = {
  // Big Tech global
  Google: "text-lg font-normal tracking-tight",
  LinkedIn: "text-lg font-bold tracking-tight",
  Microsoft: "text-lg font-semibold tracking-tight",
  Amazon: "text-lg font-black tracking-tight",
  Meta: "text-lg font-semibold tracking-tight",
  Spotify: "text-lg font-bold tracking-tight",
  Accenture: "text-base font-semibold tracking-tight",

  // Tech & fintechs BR
  Nubank: "text-lg font-extrabold tracking-tighter",
  iFood: "text-lg font-bold tracking-tight",
  "Mercado Livre": "text-base font-bold tracking-tight",
  VTEX: "text-lg font-black tracking-tight",
  Stone: "text-lg font-extrabold tracking-tight",
  PicPay: "text-lg font-bold tracking-tight",
  "XP Inc.": "text-base font-extrabold tracking-tight",

  // Bancos BR
  Itaú: "text-xl font-extrabold tracking-tighter italic",
  AMBEV: "text-lg font-black tracking-tight uppercase",
  Bradesco: "text-lg font-bold tracking-normal",         // Bradesco Sans — clean bold
  Santander: "text-lg font-extrabold tracking-tight",    // Santander Headline — forte
  BTG: "text-base font-black tracking-widest uppercase", // BTG — caps, muito pesado

  // Indústria / energia
  Petrobras: "text-base font-extrabold tracking-tight italic", // Helvetica Black Oblique feel
  VALE: "text-xl font-black tracking-widest uppercase",        // VALE — sempre caps, bold

  // Telecom
  vivo: "text-lg font-semibold tracking-tight lowercase",      // vivo — sempre minúsculo

  // Consultoria
  "Deloitte.": "text-base font-semibold tracking-tight",       // Deloitte. com ponto

  // Tech BR
  TOTVS: "text-base font-black tracking-widest uppercase",     // TOTVS — caps tech
  Magalu: "text-lg font-extrabold tracking-wide",              // Magalu Títulos — wide bold
  QuintoAndar: "text-base font-semibold tracking-tight",       // camelCase moderno
};

export default function SocialProofBar() {
  const { t } = useTranslation();

  return (
    <div className="relative z-10 bg-background py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium uppercase tracking-widest text-muted-foreground/80">
          {t("socialProof.label")}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 md:gap-x-12">
          {socialProofContent.companies.map((company) => (
            <span
              key={company}
              className={`select-none text-muted-foreground/50 transition-colors duration-200 hover:text-muted-foreground/80 ${companyStyles[company] ?? "text-base font-bold tracking-tight"}`}
            >
              {company}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
