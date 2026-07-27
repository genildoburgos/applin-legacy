import type { Metadata } from "next";
import ModelosView from "../../../(pt)/modelos/ModelosView";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("modelos", "en");

export default function EnglishTemplatesPage() {
  return <ModelosView locale="en" />;
}
