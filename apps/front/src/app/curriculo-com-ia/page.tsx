import type { Metadata } from "next";
import LandingPageClient from "./LandingPageClient";

export const metadata: Metadata = {
  metadataBase: new URL("https://app.applin.com.br"),
  title: "Currículo com IA para Cada Vaga | Score ATS Grátis | Applin",
  description:
    "Adapte seu currículo para qualquer vaga com IA. Score ATS gratuito, reescrita com palavras-chave da vaga e download em PDF + DOCX por R$ 9,90. Sem cadastro.",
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
    canonical: "/curriculo-com-ia",
  },
  openGraph: {
    title: "Currículo com IA para Cada Vaga | Applin",
    description:
      "Cole a vaga, envie seu currículo e receba uma versão otimizada com score ATS completo. Grátis para testar.",
    url: "/curriculo-com-ia",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
  },
  twitter: {
    card: "summary_large_image",
    title: "Currículo com IA para Cada Vaga | Applin",
    description:
      "Adapte seu currículo com IA. Score ATS grátis, download por R$ 9,90. Sem cadastro.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CurriculoComIaPage() {
  return <LandingPageClient />;
}
