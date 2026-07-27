import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-para-estagio", "en");

export default function EnglishInternshipPage() {
  return (
    <LpPageClient variant="estagio">
      <RelatedResumeGuides currentPath="/en/internship-resume-guide" />
      <RelatedBlogPosts contextPath="/curriculo-para-estagio" locale="en-US" heading="Internship Resume Guides" />
    </LpPageClient>
  );
}
