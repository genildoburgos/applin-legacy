import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import AjudaClient from "./AjudaClient";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Central de Ajuda | Applin",
    description: "Ajuda rápida para usar o Applin e tirar dúvidas frequentes.",
    alternates: {
      languages: {
        "pt-BR": { title: "Central de Ajuda | Applin" },
        "en-US": { title: "Help Center | Applin" },
        "es-ES": { title: "Centro de Ayuda | Applin" },
      },
    },
  };
}

export default function AjudaPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <AjudaClient />
      </main>
      <Footer />
    </div>
  );
}
