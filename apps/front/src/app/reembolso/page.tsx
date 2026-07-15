import type { Metadata } from "next";
import Link from "next/link";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import ReembolsoClient from "./ReembolsoClient";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Política de Reembolso | Applin",
    description:
      "Conheça a política de reembolso do Applin. Garantia incondicional de 7 dias para todas as compras de otimização de currículo.",
    alternates: {
      languages: {
        "pt-BR": { title: "Política de Reembolso | Applin" },
        "en-US": { title: "Refund Policy | Applin" },
        "es-ES": { title: "Política de Reembolso | Applin" },
      },
    },
  };
}

export default function ReembolsoPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <ReembolsoClient />
      </main>
      <Footer />
    </div>
  );
}
