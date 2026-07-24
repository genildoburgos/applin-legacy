import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import StructuredData, { buildCurriculoComIaStructuredData } from "@/components/seo/StructuredData";

const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Applin - Currículo com IA e Score ATS",
};

export const metadata: Metadata = {
  title: "Currículo com IA para Cada Vaga | Otimização ATS | Applin",
  description:
    "Entenda como a IA analisa a vaga, identifica palavras-chave e adapta seu currículo para sistemas ATS. Veja o Score e o resultado antes de pagar.",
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
    title: "Currículo com IA para Cada Vaga | Otimização ATS | Applin",
    description:
      "Entenda como a IA analisa a vaga, identifica palavras-chave e adapta seu currículo para sistemas ATS. Veja o Score e o resultado antes de pagar.",
    url: "/curriculo-com-ia",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Currículo com IA para Cada Vaga | Otimização ATS | Applin",
    description:
      "Veja como a IA adapta seu currículo para vagas específicas com análise ATS e preview antes do pagamento.",
    images: [ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

import CurriculoComIaClient from "./CurriculoComIaClient";

export default function CurriculoComIaPage() {
  return (
    <>
      <StructuredData data={buildCurriculoComIaStructuredData()} />
      <CurriculoComIaClient>
        <RelatedResumeGuides currentPath="/curriculo-com-ia" />
        <RelatedBlogPosts contextPath="/curriculo-com-ia" heading="Guias do blog para currículo ATS" />
      </CurriculoComIaClient>
    </>
  );
}
