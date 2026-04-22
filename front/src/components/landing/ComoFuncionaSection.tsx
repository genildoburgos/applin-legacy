"use client";

import { motion, Variants } from "framer-motion";
import { Target, Languages, FileEdit } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Sincronize com a Vaga",
    description: "Faça upload do seu currículo atual e cole a descrição da vaga desejada. A IA mapeia instantaneamente as lacunas e oportunidades.",
    icon: Target,
  },
  {
    number: "02",
    title: "Otimização IA",
    description: "Escolha o idioma (EN, PT, ES) e o modelo ideal (Classic, Elite, etc). Nossa IA reescreve suas experiências focando nos requisitos da vaga.",
    icon: Languages,
  },
  {
    number: "03",
    title: "Revise e Conquiste",
    description: "Você tem controle total: revise manualmente cada detalhe antes de baixar o PDF final otimizado para sistemas ATS.",
    icon: FileEdit,
  }
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function ComoFuncionaSection() {
  return (
    <section id="como-funciona" className="bg-[#0A0F14] py-24 text-white">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[#EAB308] font-bold tracking-[0.2em] uppercase text-sm mb-4 block">
            Três passos para a aprovação
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Como o Applin funciona?
          </h2>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div 
                key={step.number}
                variants={itemVariants}
                className="relative flex flex-col bg-slate-900/40 border border-slate-800 rounded-sm p-8 group hover:bg-slate-900/60 hover:border-slate-700 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="w-12 h-12 rounded-sm bg-[#EAB308]/10 border border-[#EAB308]/20 flex items-center justify-center group-hover:bg-[#EAB308]/20 transition-colors duration-300">
                    <Icon className="w-6 h-6 text-[#EAB308]" />
                  </div>
                  <span className="text-4xl font-black text-slate-800/80 group-hover:text-slate-700 transition-colors duration-300">
                    {step.number}
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-slate-200 mb-4 tracking-tight">
                  {step.title}
                </h3>
                
                <p className="text-slate-400 leading-relaxed text-sm">
                  {step.description}
                </p>

                {/* Connecting Line (Desktop only, not on last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-14 left-[calc(100%-2rem)] w-16 h-px bg-slate-800" />
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
