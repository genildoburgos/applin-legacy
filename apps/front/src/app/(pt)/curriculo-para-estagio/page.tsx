import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-para-estagio", "pt");

export default function EstagioPage() {
  return (
    <LpPageClient variant="estagio">
      <RelatedResumeGuides currentPath="/curriculo-para-estagio" />
      <RelatedBlogPosts contextPath="/curriculo-para-estagio" heading="Guias do blog para estágio" />
    </LpPageClient>
  );
}
