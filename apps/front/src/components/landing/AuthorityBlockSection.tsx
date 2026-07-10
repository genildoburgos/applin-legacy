"use client";

import { motion } from "framer-motion";
import { authorityBlockConfig } from "./config";

export default function AuthorityBlockSection() {
  return (
    <section id="autoridade" className="py-12 md:py-16 bg-muted/20 border-y border-border/50">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="flex flex-col items-center text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <h2 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
            {authorityBlockConfig.heading}
          </h2>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {authorityBlockConfig.platforms.map((platform) => (
              <span
                key={platform}
                className="inline-flex items-center rounded-full bg-card px-4 py-2 text-sm font-medium text-foreground border border-border shadow-sm"
              >
                {platform}
              </span>
            ))}
          </div>

          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {authorityBlockConfig.supportingText}
          </p>

          <p className="mt-3 max-w-2xl text-xs text-muted-foreground/60">
            {authorityBlockConfig.disclaimer}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
