import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import CurriculoComIaClient from "./CurriculoComIaClient";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Currículo com IA para transformar sua experiência | Applin",
  description: "Adapte seu currículo para cada vaga com inteligência artificial, sem inventar informações.",
  alternates: { canonical: "https://applin.com.br/curriculo-com-ia-alt" },
  robots: { index: false, follow: true },
  openGraph: {
    title: "Currículo com IA para transformar sua experiência | Applin",
    description: "Adapte seu currículo para cada vaga com inteligência artificial.",
    url: "https://applin.com.br/curriculo-com-ia-alt",
    type: "website",
  },
};

export default function CurriculoComIaPage() {
  return (
    <CurriculoComIaClient>
      <RelatedBlogPosts contextPath="/curriculo-com-ia" heading="Guias do blog para currículo ATS" />
    </CurriculoComIaClient>
  );
}
