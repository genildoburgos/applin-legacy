import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-em-ingles", "pt");

export default function InglesPage() {
  return (
    <LpPageClient variant="ingles">
      <RelatedResumeGuides currentPath="/curriculo-em-ingles" />
      <RelatedBlogPosts contextPath="/curriculo-em-ingles" heading="Guias do blog para currículo em inglês" />
    </LpPageClient>
  );
}
