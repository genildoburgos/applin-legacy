import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import PrecosContent from "./PrecosContent";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

export const metadata: Metadata = {
  title: "Preços | Applin",
  description:
    `Otimize seu currículo por apenas ${MICRO_SAAS_PRICE_LABEL}. Veja como funciona nosso modelo de pagamento único por currículo adaptado com IA.`,
};

export default function PrecosPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <PrecosContent />
      </main>
      <Footer />
    </div>
  );
}
