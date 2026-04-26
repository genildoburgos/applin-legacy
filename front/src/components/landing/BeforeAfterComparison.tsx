"use client";

import { motion } from "framer-motion";

export default function BeforeAfterComparison() {
  return (
    <section className="pb-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto"
        >
          <div className="h-full rounded-lg border border-border bg-card p-6 text-left md:p-8">
            <div className="mb-6 text-xs font-semibold uppercase tracking-wider text-destructive">
              ANTES — currículo genérico
            </div>
            <ul className="space-y-4">
              <li className="text-sm text-muted-foreground md:text-base">&quot;Profissional com experiência em TI&quot;</li>
              <li className="text-sm text-muted-foreground md:text-base">&quot;Habilidades em sistemas e processos&quot;</li>
              <li className="text-sm text-muted-foreground md:text-base">&quot;Trabalho bem em equipe&quot;</li>
            </ul>
          </div>

          <div className="relative h-full overflow-hidden rounded-lg border border-brand/30 bg-brand/5 p-6 text-left md:p-8">
            <div className="relative z-10">
              <div className="mb-6 text-xs font-semibold uppercase tracking-wider text-emerald-600">
                DEPOIS — otimizado para a vaga  
              </div>
              <ul className="space-y-4 font-medium">
                <li className="text-sm text-foreground md:text-base">&quot;Engenheiro de software com 4 anos em Node.js&quot;</li>
                <li className="text-sm text-foreground md:text-base">&quot;Liderou migração de microserviços AWS reduzindo latência em 40%&quot;</li>
                <li className="text-sm text-foreground md:text-base">&quot;Colaboração ágil em squads de produto&quot;</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
