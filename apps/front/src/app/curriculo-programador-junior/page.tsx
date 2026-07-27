import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-programador-junior", "pt");

export default function JuniorPage() {
  return (
    <LpPageClient variant="junior">
      <RelatedResumeGuides currentPath="/curriculo-programador-junior" />
      <RelatedBlogPosts contextPath="/curriculo-programador-junior" heading="Guias do blog para programadores júnior" />
    </LpPageClient>
  );
}
