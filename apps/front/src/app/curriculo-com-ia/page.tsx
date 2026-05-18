import type { Metadata } from "next";
import LandingPageClient from "./LandingPageClient";

export const metadata: Metadata = {
  metadataBase: new URL("https://app.applin.com.br"),
  title: "Currículo com IA | Applin",
  description:
    "Crie um currículo otimizado com IA para cada vaga, com estrutura clara, foco em ATS e download pronto para envio.",
  alternates: {
    canonical: "/curriculo-com-ia",
  },
  openGraph: {
    title: "Currículo com IA | Applin",
    description:
      "Crie um currículo otimizado com IA para cada vaga, com estrutura clara, foco em ATS e download pronto para envio.",
    url: "/curriculo-com-ia",
    type: "website",
    siteName: "Applin",
  },
};

export default function CurriculoComIaPage() {
  return <LandingPageClient />;
}
