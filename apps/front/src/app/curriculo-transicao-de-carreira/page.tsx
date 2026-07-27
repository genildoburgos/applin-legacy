import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-transicao-de-carreira", "pt");

export default function TransicaoPage() {
  return (
    <LpPageClient variant="transicao">
      <RelatedResumeGuides currentPath="/curriculo-transicao-de-carreira" />
      <RelatedBlogPosts contextPath="/curriculo-transicao-de-carreira" heading="Guias do blog para transição de carreira" />
    </LpPageClient>
  );
}
