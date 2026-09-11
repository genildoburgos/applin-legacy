import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import ServicesCatalogFlow from "./ServicesCatalogFlow";

const title = "Serviços para seu currículo | Applin";
const description = "Conheça os serviços do Applin para organizar seu currículo e preparar sua candidatura.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  alternates: { canonical: "https://applin.com.br/servicos" },
  openGraph: { title, description, url: "https://applin.com.br/servicos", type: "website", siteName: "Applin", locale: "pt_BR", images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["https://applin.com.br/opengraph-image"] },
  robots: { index: true, follow: true },
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <RootHeader />
      <ServicesCatalogFlow />
    </div>
  );
}
