import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-primeiro-emprego", "es");

export default function SpanishFirstJobPage() {
  return (
    <LpPageClient variant="primeiro-emprego">
      <RelatedResumeGuides currentPath="/es/curriculum-primer-empleo" />
      <RelatedBlogPosts contextPath="/curriculo-primeiro-emprego" locale="es-ES" heading="Guías de primer empleo" />
    </LpPageClient>
  );
}
