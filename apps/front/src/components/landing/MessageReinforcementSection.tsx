"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { reinforcementContent, reinforcementChecklist } from "./config";

export default function MessageReinforcementSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-12 md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            {reinforcementContent.headline}
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
            {reinforcementContent.description}
          </p>
        </div>

        <div className="mx-auto max-w-2xl">
          <ul className="space-y-4">
            {reinforcementChecklist.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                <span className="text-sm md:text-base text-foreground">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 font-semibold"
          >
            <Link href={reinforcementContent.ctaHref}>
              {reinforcementContent.ctaLabel}
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
