import type { Metadata } from "next";
import InstitutionalLandingClient from "./InstitutionalLandingClient";

const title = "Applin — Crie seu currículo profissional para a vaga que você quer";
const description =
  "Cole a vaga, envie seu currículo e veja uma versão clara, organizada e direcionada. Teste grátis e pague apenas para baixar PDF e DOCX.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: title }],
  },
  alternates: { canonical: "https://applin.com.br/" },
  robots: { index: true, follow: true },
};

export default function HomePage() {
  return <InstitutionalLandingClient />;
}
