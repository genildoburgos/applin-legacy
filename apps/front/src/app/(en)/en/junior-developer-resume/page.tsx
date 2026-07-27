import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-programador-junior", "en");

export default function EnglishJuniorDevPage() {
  return (
    <LpPageClient variant="junior">
      <RelatedResumeGuides currentPath="/en/junior-developer-resume" />
      <RelatedBlogPosts contextPath="/curriculo-programador-junior" locale="en-US" heading="Junior Dev Career Guides" />
    </LpPageClient>
  );
}
