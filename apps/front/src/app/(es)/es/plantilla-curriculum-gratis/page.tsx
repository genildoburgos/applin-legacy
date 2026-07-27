import type { Metadata } from "next";
import LpPageClient from "@/components/landing/LpPageClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("template-gratis", "es");

export default function SpanishFreeResumeTemplatePage() {
  return <LpPageClient variant="template-gratis" />;
}
