import type { Metadata } from "next";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import StructuredData, { buildHomeStructuredData } from "@/components/seo/StructuredData";
import LandingPageClient from "./curriculo-com-ia/LandingPageClient";

const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Applin - Currículo com IA e Score ATS",
};

export const metadata: Metadata = {
  title: "Applin | Currículo com IA e Score ATS Grátis",
  description:
    "Crie e adapte seu currículo para diferentes vagas com Inteligência Artificial. Veja o Score ATS e o preview grátis antes de baixar PDF e DOCX.",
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
    canonical: "https://applin.com.br/",
  },
  openGraph: {
    title: "Applin | Currículo com IA e Score ATS Grátis",
    description:
      "Crie e adapte seu currículo para diferentes vagas com Inteligência Artificial. Veja o Score ATS e o preview grátis antes de baixar PDF e DOCX.",
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Applin | Currículo com IA e Score ATS Grátis",
    description:
      "Crie e adapte seu currículo para vagas reais com IA, Score ATS e preview grátis.",
    images: [ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return (
    <>
      <StructuredData data={buildHomeStructuredData()} />
      <LandingPageClient>
        <RelatedResumeGuides
          currentPath="/"
          title="Guias de currículo para cada momento da sua carreira"
          description="Explore os principais guias do Applin para adaptar seu currículo com IA, ATS e contexto da vaga."
        />
      </LandingPageClient>
    </>
  );
}
