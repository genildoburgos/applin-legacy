import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-primeiro-emprego", "pt");

export default function PrimeiroEmpregoPage() {
  return (
    <LpPageClient variant="primeiro-emprego">
      <RelatedResumeGuides currentPath="/curriculo-primeiro-emprego" />
      <RelatedBlogPosts contextPath="/curriculo-primeiro-emprego" heading="Guias do blog para primeiro emprego" />
    </LpPageClient>
  );
}
