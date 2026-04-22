"use client";

import { Scan, PenTool, Search, ShieldCheck } from "lucide-react";
import { motion, Variants } from "framer-motion";

const aiFeatures = [
  {
    icon: Scan,
    title: "Matching de Vaga",
    description: "Sincronize seu perfil com os requisitos reais da vaga."
  },
  {
    icon: PenTool,
    title: "Escrita de Impacto",
    description: "IA que redige experiências focadas em resultados."
  },
  {
    icon: Search,
    title: "Otimização de Keywords",
    description: "IA identifica e insere as habilidades que os recrutadores buscam."
  },
  {
    icon: ShieldCheck,
    title: "Blindagem ATS",
    description: "Estruturas rigorosamente testadas para 100% de legibilidade."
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
    <section className="bg-[#0A0F14] py-24 border-t border-slate-900/50">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="mb-16">
          <h2 className="text-sm font-bold tracking-[0.2em] text-[#EAB308] uppercase mb-4">
            AI ENGINE
          </h2>
          <h3 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Engenharia de precisão para sua carreira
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
              className="flex flex-col items-start space-y-4"
            >
              <div className="text-[#EAB308]">
                <feature.icon size={28} strokeWidth={1.5} />
              </div>
              <div>
                <h4 className="text-slate-100 font-bold mb-2 tracking-tight">
                  {feature.title}
                </h4>
                <p className="text-slate-400 text-sm leading-relaxed max-w-[240px]">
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
