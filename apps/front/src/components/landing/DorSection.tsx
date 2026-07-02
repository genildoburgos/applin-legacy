"use client";

import { Briefcase, ScanSearch, Timer } from "lucide-react";
import { Card } from "@/components/ui/card";
import { dorVariants } from "./config";
import { motion } from "framer-motion";

const defaultIcons = [Briefcase, ScanSearch, Timer];

interface DorSectionProps {
  variant?: string;
}

export default function DorSection({ variant }: DorSectionProps) {
  const content = dorVariants[variant ?? "default"] ?? dorVariants.default;

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            {content.headline}
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
            {content.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.pains.map((pain, index) => {
            const Icon = defaultIcons[index % defaultIcons.length];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                whileHover={{ y: -4 }}
                className="flex flex-col h-full"
              >
                <Card className="rounded-2xl border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-red-500/20 transition-all duration-300 flex-1">
                  <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-500 dark:text-red-400">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-foreground">
                    {pain.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {pain.description}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-12 text-center text-base font-semibold text-foreground md:text-lg">
          {content.closingPhrase}
        </p>

        <p className="mt-2 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">
          Cada vaga pede um currículo específico.
        </p>
      </div>
    </section>
  );
}
