import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import StructuredData, { buildCurriculoComIaStructuredData } from "@/components/seo/StructuredData";
import CurriculoComIaClient from "../../../(pt)/curriculo-com-ia/CurriculoComIaClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-com-ia", "es");

export default function SpanishAiResumeBuilderPage() {
  return (
    <>
      <StructuredData data={buildCurriculoComIaStructuredData({ locale: "es" })} />
      <CurriculoComIaClient>
        <RelatedResumeGuides currentPath="/es/creador-curriculum-ia" />
        <RelatedBlogPosts contextPath="/curriculo-com-ia" locale="es-ES" heading="Guías del blog sobre currículum ATS" />
      </CurriculoComIaClient>
    </>
  );
}
