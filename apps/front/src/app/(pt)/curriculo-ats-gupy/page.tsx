import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-ats-gupy", "pt");

export default function GupyPage() {
  return (
    <LpPageClient variant="gupy">
      <RelatedResumeGuides currentPath="/curriculo-ats-gupy" />
      <RelatedBlogPosts contextPath="/curriculo-ats-gupy" heading="Guias do blog sobre currículo ATS" />
    </LpPageClient>
  );
}
