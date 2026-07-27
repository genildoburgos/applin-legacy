import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-ats-gupy", "es");

export default function SpanishAtsPage() {
  return (
    <LpPageClient variant="gupy">
      <RelatedResumeGuides currentPath="/es/curriculum-ats-evaluador" />
      <RelatedBlogPosts contextPath="/curriculo-ats-gupy" locale="es-ES" heading="Guías del blog sobre currículum ATS" />
    </LpPageClient>
  );
}
