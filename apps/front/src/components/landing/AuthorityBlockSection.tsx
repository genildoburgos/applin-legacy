"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { User } from "lucide-react";
import { authorityBlockConfig } from "./config";

export default function AuthorityBlockSection() {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="autoridade" className="py-16 md:py-24 bg-muted/20 border-y border-border/50 overflow-hidden">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left Column: HR Specialist Image & Quote */}
          <motion.div
            className="lg:col-span-5 flex flex-col items-center lg:items-start"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-card border border-border shadow-lg p-3">
              {!imageError ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                  <Image
                    src="/images/hr_specialist_smiling.jpg"
                    alt="Juliana Costa, Especialista em Recrutamento"
                    fill
                    sizes="(max-w-768px) 100vw, 384px"
                    className="object-cover"
                    onError={() => setImageError(true)}
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <User className="size-12 opacity-40 mb-2" />
                  <span className="text-sm font-semibold">Juliana Costa</span>
                </div>
              )}
              <div className="mt-4 px-2">
                <p className="text-sm italic text-muted-foreground leading-relaxed">
                  &ldquo;Sistemas automáticos eliminam currículos sem formatação legível. O modelo da Applin é exatamente o que nós, recrutadores, gostamos de ler.&rdquo;
                </p>
                <p className="mt-2 text-xs font-bold text-foreground">
                  — Juliana Costa, <span className="font-normal text-muted-foreground">Especialista em Recrutamento & Seleção.</span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Platform Badges & Description */}
          <motion.div
            className="lg:col-span-7 flex flex-col justify-center"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          >
            <span className="mb-3 self-start text-xs font-semibold uppercase tracking-[0.05em] text-brand">
              COMPATIBILIDADE ATS
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl leading-tight">
              {authorityBlockConfig.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {authorityBlockConfig.supportingText}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {authorityBlockConfig.platforms.map((platform) => (
                <div
                  key={platform}
                  className="inline-flex items-center justify-center rounded-xl bg-card px-5 py-2.5 text-sm font-bold text-foreground border border-border shadow-sm hover:border-brand/30 hover:shadow-md transition-all duration-200 cursor-default"
                >
                  {platform}
                </div>
              ))}
            </div>

            <p className="mt-8 text-xs leading-relaxed text-muted-foreground/60 border-t border-border/60 pt-4">
              {authorityBlockConfig.disclaimer}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
