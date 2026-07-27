import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-em-ingles", "en");

export default function EnglishResumeGuidePage() {
  return (
    <LpPageClient variant="ingles">
      <RelatedResumeGuides currentPath="/en/english-resume-guide" />
      <RelatedBlogPosts contextPath="/curriculo-em-ingles" locale="en-US" heading="English Resume & Remote Job Guides" />
    </LpPageClient>
  );
}
