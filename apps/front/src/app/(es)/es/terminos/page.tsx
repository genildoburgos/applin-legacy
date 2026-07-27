import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import TermosClient from "../../../(pt)/termos/TermosClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("termos", "es");

export default function SpanishTermsPage() {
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
