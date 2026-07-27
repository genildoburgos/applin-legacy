"use client";

import { Badge } from "@/components/ui/badge";
import type { BlogHealthStatus } from "../../lib/blogHealth";

const HEALTH_LABELS = {
  healthy: "Saudável",
  opportunity: "Oportunidade",
  "needs-review": "Revisar",
  draft: "Rascunho",
  unmeasured: "Não medido",
} as const satisfies Record<BlogHealthStatus, string>;

const HEALTH_CLASSES = {
  healthy: "border-emerald-200 bg-emerald-50 text-emerald-700",
  opportunity: "border-blue-200 bg-blue-50 text-blue-700",
  "needs-review": "border-amber-200 bg-amber-50 text-amber-700",
  draft: "border-neutral-200 bg-neutral-50 text-neutral-600",
  unmeasured: "border-slate-200 bg-slate-50 text-slate-600",
} as const satisfies Record<BlogHealthStatus, string>;

export function BlogHealthBadge({ status }: { status: BlogHealthStatus }) {
  return <Badge className={`${HEALTH_CLASSES[status]} border font-bold`}>{HEALTH_LABELS[status]}</Badge>;
}
