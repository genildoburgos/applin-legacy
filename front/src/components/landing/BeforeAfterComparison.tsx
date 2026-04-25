"use client";

import { motion } from "framer-motion";

export default function BeforeAfterComparison() {
  return (
    <section className="bg-[#0A0F14] pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto"
        >
          {/* ANTES */}
          <div className="border border-red-900/30 bg-red-950/20 rounded-sm p-6 md:p-8 text-left h-full">
            <div className="text-red-500/80 text-xs font-semibold uppercase tracking-wider mb-6">
              ANTES — currículo genérico
            </div>
            <ul className="space-y-4">
              <li className="text-red-400/80 text-sm md:text-base">&quot;Profissional com experiência em TI&quot;</li>
              <li className="text-red-400/80 text-sm md:text-base">&quot;Habilidades em sistemas e processos&quot;</li>
              <li className="text-red-400/80 text-sm md:text-base">&quot;Trabalho bem em equipe&quot;</li>
            </ul>
          </div>

          {/* DEPOIS */}
          <div className="border border-green-900/40 bg-green-950/20 rounded-sm p-6 md:p-8 text-left relative overflow-hidden h-full">
            <div className="absolute inset-0 bg-green-500/5 blur-[50px]"></div>
            <div className="relative z-10">
              <div className="text-green-500/90 text-xs font-semibold uppercase tracking-wider mb-6">
                DEPOIS — otimizado para a vaga
              </div>
              <ul className="space-y-4 font-medium">
                <li className="text-green-400/90 text-sm md:text-base">&quot;Engenheiro de software com 4 anos em Node.js&quot;</li>
                <li className="text-green-400/90 text-sm md:text-base">&quot;Liderou migração de microserviços AWS reduzindo latência em 40%&quot;</li>
                <li className="text-green-400/90 text-sm md:text-base">&quot;Colaboração ágil em squads de produto&quot;</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
