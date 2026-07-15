import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import TermosClient from "./TermosClient";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Termos de Uso | Applin",
    description: "Termos e condições para uso da plataforma Applin.",
    alternates: {
      languages: {
        "pt-BR": { title: "Termos de Uso | Applin" },
        "en-US": { title: "Terms of Use | Applin" },
        "es-ES": { title: "Términos de Uso | Applin" },
      },
    },
  };
}

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <TermosClient />
      </main>
      <Footer />
    </div>
  );
}
