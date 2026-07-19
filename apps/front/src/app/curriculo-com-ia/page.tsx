import type { Metadata } from "next";

import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

export const metadata: Metadata = {
  metadataBase: new URL("https://app.applin.com.br"),
  title: "Currículo com IA para Cada Vaga | Score ATS Grátis | Applin",
  description:
    `Adapte seu currículo para qualquer vaga com IA. Score ATS gratuito, reescrita com palavras-chave da vaga e download em PDF + DOCX por ${MICRO_SAAS_PRICE_LABEL}. Sem cadastro.`,
  keywords: [
    "currículo com ia",
    "currículo otimizado",
    "score ats",
    "currículo para vaga",
    "adaptar currículo",
    "inteligência artificial currículo",
    "currículo ats",
    "palavras-chave currículo",
    "currículo profissional",
    "applin",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Currículo com IA para Cada Vaga | Applin",
    description:
      `Adapte seu currículo para qualquer vaga com IA. Score ATS gratuito, reescrita com palavras-chave da vaga e download em PDF + DOCX por ${MICRO_SAAS_PRICE_LABEL}. Sem cadastro.`,
    url: "/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Currículo com IA para Cada Vaga | Applin",
    description:
      `Adapte seu currículo com IA. Score ATS grátis, download por ${MICRO_SAAS_PRICE_LABEL}. Sem cadastro.`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

import CurriculoComIaClient from "./CurriculoComIaClient";

export default function CurriculoComIaPage() {
  return <CurriculoComIaClient />;
}
