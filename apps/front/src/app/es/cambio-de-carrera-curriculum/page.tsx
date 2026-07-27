import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-transicao-de-carreira", "es");

export default function SpanishCareerChangePage() {
  return (
    <LpPageClient variant="transicao">
      <RelatedResumeGuides currentPath="/es/cambio-de-carrera-curriculum" />
      <RelatedBlogPosts contextPath="/curriculo-transicao-de-carreira" locale="es-ES" heading="Guías de cambio de carrera" />
    </LpPageClient>
  );
}
