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
};

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <RootHeader />
      <ServicesCatalogFlow />
    </div>
  );
}
