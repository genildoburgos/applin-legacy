import type { Metadata } from "next";
import ModelosView from "./ModelosView";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("modelos", "pt");

export default function ModelosPage() {
  return <ModelosView locale="pt" />;
}
