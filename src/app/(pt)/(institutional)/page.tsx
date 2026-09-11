import type { Metadata } from "next";
import InstitutionalLandingClient from "./InstitutionalLandingClient";

const title = "Applin — Crie seu currículo profissional para a vaga que você quer";
const description =
  "Envie seu currículo ou histórico de trabalho e receba uma versão clara, organizada e pronta para a vaga. Entrega rápida em PDF e Word.";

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
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: title }],
  },
  alternates: { canonical: "https://applin.com.br/" },
  robots: { index: true, follow: true },
};

export default function HomePage() {
  return <InstitutionalLandingClient />;
}
