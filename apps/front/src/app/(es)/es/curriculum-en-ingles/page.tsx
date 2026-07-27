import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-em-ingles", "es");

export default function SpanishEnglishResumeGuidePage() {
  return (
    <LpPageClient variant="ingles">
      <RelatedResumeGuides currentPath="/es/curriculum-en-ingles" />
      <RelatedBlogPosts contextPath="/curriculo-em-ingles" locale="es-ES" heading="Guías de currículum en inglés" />
    </LpPageClient>
  );
}
