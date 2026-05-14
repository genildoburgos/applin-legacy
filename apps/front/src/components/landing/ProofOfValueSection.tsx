"use client";

import { Card } from "@/components/ui/card";
import { proofOfValueContent, metricItems } from "./config";

export default function ProofOfValueSection() {
  return (
    <section id="prova-valor" className="py-16 md:py-24 bg-elevated">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            {proofOfValueContent.headline}
          </h2>
        </div>

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {metricItems.map((metric, index) => (
            <Card
              key={index}
              className="rounded-2xl border-border bg-card p-6 shadow-sm"
            >
              <p className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                {metric.value}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {metric.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
