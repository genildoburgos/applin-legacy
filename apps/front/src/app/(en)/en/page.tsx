import type { Metadata } from "next";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import StructuredData, { buildHomeStructuredData } from "@/components/seo/StructuredData";
import LandingPageClient from "../../(pt)/curriculo-com-ia/LandingPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("home", "en");

export default function EnglishHomePage() {
  return (
    <>
      <StructuredData data={buildHomeStructuredData()} />
      <LandingPageClient pageIntent="home">
        <RelatedResumeGuides currentPath="/en" />
      </LandingPageClient>
    </>
  );
}
