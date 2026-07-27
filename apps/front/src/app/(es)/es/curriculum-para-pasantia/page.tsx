import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-para-estagio", "es");

export default function SpanishInternshipPage() {
  return (
    <LpPageClient variant="estagio">
      <RelatedResumeGuides currentPath="/es/curriculum-para-pasantia" />
      <RelatedBlogPosts contextPath="/curriculo-para-estagio" locale="es-ES" heading="Guías de currículum para pasantías" />
    </LpPageClient>
  );
}
