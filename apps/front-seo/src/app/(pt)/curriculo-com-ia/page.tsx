import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import StructuredData, { buildCurriculoComIaStructuredData } from "@/components/seo/StructuredData";
import CurriculoComIaClient from "./CurriculoComIaClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-com-ia", "pt");

export default function CurriculoComIaPage() {
  return (
    <>
      <StructuredData data={buildCurriculoComIaStructuredData({ locale: "pt" })} />
      <CurriculoComIaClient>
        <RelatedResumeGuides currentPath="/curriculo-com-ia" />
        <RelatedBlogPosts contextPath="/curriculo-com-ia" heading="Guias do blog para currículo ATS" />
      </CurriculoComIaClient>
    </>
  );
}
