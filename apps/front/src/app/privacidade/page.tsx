import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import PrivacidadeClient from "./PrivacidadeClient";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Política de Privacidade | Applin",
    description: "Saiba como o Applin coleta, usa e protege seus dados.",
    alternates: {
      languages: {
        "pt-BR": { title: "Política de Privacidade | Applin" },
        "en-US": { title: "Privacy Policy | Applin" },
        "es-ES": { title: "Política de Privacidad | Applin" },
      },
    },
  };
}

export default function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <PrivacidadeClient />
      </main>
      <Footer />
    </div>
  );
}
