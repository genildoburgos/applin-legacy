import type { Metadata } from "next";
import StructuredData, { buildHomeStructuredData } from "@/components/seo/StructuredData";
import LandingPageClient from "./curriculo-com-ia/LandingPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("home", "pt");

export default function HomePage() {
  return (
    <>
      <StructuredData data={buildHomeStructuredData()} />
      <LandingPageClient pageIntent="home">
        {/* Temporariamente oculto: há apenas um guia institucional relacionado publicado. */}
      </LandingPageClient>
    </>
  );
}
