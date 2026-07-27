import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-programador-junior", "es");

export default function SpanishJuniorDevPage() {
  return (
    <LpPageClient variant="junior">
      <RelatedResumeGuides currentPath="/es/curriculum-programador-junior" />
      <RelatedBlogPosts contextPath="/curriculo-programador-junior" locale="es-ES" heading="Guías del blog para programadores junior" />
    </LpPageClient>
  );
}
