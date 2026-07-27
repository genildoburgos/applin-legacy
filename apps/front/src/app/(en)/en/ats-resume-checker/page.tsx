import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-ats-gupy", "en");

export default function EnglishAtsPage() {
  return (
    <LpPageClient variant="gupy">
      <RelatedResumeGuides currentPath="/en/ats-resume-checker" />
      <RelatedBlogPosts contextPath="/curriculo-ats-gupy" locale="en-US" heading="ATS Resume Blog Guides" />
    </LpPageClient>
  );
}
