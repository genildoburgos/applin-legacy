import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import PrecosContent from "./PrecosContent";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("precos", "pt");

export default function PrecosPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <PrecosContent locale="pt" />
      </main>
      <Footer />
    </div>
  );
}
