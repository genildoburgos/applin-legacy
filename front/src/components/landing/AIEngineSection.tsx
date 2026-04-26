"use client";

import { Scan, PenTool, Search, ShieldCheck } from "lucide-react";
import { motion, Variants } from "framer-motion";

const aiFeatures = [
  {
    icon: Scan,
    title: "Resumo Profissional Direcionado",
    description: "IA que reorganiza seu resumo para conectar suas experiências à vaga."
  },
  {
    icon: PenTool,
    title: "Experiências com Impacto",
    description: "Destaque suas conquistas reais de forma clara e objetiva."
  },
  {
    icon: Search,
    title: "Palavras-chave Estratégicas",
    description: "Identificação e posicionamento dos termos mais relevantes para a triagem."
  },
  {
    icon: ShieldCheck,
    title: "Estrutura Legível",
    description: "Layouts pensados para facilitar a leitura por sistemas e recrutadores."
  }
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.5, ease: "easeOut" } 
  }
};

export default function AIEngineSection() {
  return (
    <section id="ats" className="border-t border-border py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-brand">
            Ajustes Estratégicos
          </h2>
          <h3 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Cada ajuste tem um objetivo: deixar sua candidatura mais clara, relevante e competitiva.
          </h3>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {aiFeatures.map((feature, index) => (
            <motion.div 
              key={index}
              variants={itemVariants}
              className="flex flex-col items-start space-y-4 rounded-lg border border-border bg-card p-6"
            >
              <div className="text-brand">
                <feature.icon size={28} strokeWidth={1.5} />
              </div>
              <div>
                <h4 className="mb-2 font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h4>
                <p className="max-w-[240px] text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
