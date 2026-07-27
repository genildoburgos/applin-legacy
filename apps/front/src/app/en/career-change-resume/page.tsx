import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-transicao-de-carreira", "en");

export default function EnglishCareerChangePage() {
  return (
    <LpPageClient variant="transicao">
      <RelatedResumeGuides currentPath="/en/career-change-resume" />
      <RelatedBlogPosts contextPath="/curriculo-transicao-de-carreira" locale="en-US" heading="Career Change Resume Guides" />
    </LpPageClient>
  );
}
