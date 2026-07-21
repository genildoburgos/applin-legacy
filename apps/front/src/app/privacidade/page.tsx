import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import PrivacidadeClient from "./PrivacidadeClient";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Política de Privacidade | Applin",
    description: "Saiba como o Applin coleta, usa e protege seus dados.",
    alternates: {
      canonical: "/privacidade",
    },
    robots: { index: true, follow: true },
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
