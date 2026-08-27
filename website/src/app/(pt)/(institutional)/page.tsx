import type { Metadata } from "next";
import InstitutionalLandingClient from "./InstitutionalLandingClient";

const title = "Applin — Soluções digitais para transformar ideias em movimento";
const description =
  "O Applin reúne serviços práticos, tecnologia e inteligência artificial para ajudar pessoas e negócios a avançarem.";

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
