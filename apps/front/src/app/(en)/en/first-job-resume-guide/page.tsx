import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-primeiro-emprego", "en");

export default function EnglishFirstJobPage() {
  return (
    <LpPageClient variant="primeiro-emprego">
      <RelatedResumeGuides currentPath="/en/first-job-resume-guide" />
      <RelatedBlogPosts contextPath="/curriculo-primeiro-emprego" locale="en-US" heading="First Job Resume Guides" />
    </LpPageClient>
  );
}
