import type { Metadata } from "next";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import RelatedResumeGuides from "@/components/seo/RelatedResumeGuides";
import StructuredData, { buildCurriculoComIaStructuredData } from "@/components/seo/StructuredData";
import CurriculoComIaClient from "../../../(pt)/curriculo-com-ia/CurriculoComIaClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("curriculo-com-ia", "en");

export default function EnglishAiResumeBuilderPage() {
  return (
    <>
      <StructuredData data={buildCurriculoComIaStructuredData({ locale: "en" })} />
      <CurriculoComIaClient>
        <RelatedResumeGuides currentPath="/en/ai-resume-builder" />
        <RelatedBlogPosts contextPath="/curriculo-com-ia" locale="en-US" heading="Blog Guides for ATS Resumes" />
      </CurriculoComIaClient>
    </>
  );
}
