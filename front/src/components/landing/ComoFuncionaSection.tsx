"use client";

import { motion, Variants } from "framer-motion";
import { Upload, Zap, Eye } from "lucide-react";
import BeforeAfterComparison from "./BeforeAfterComparison";

const steps = [
  {
    number: "01",
    title: "Envie o currículo que você já tem",
    description: "Cole o PDF ou DOCX atual. Não importa o formato — a IA extrai tudo. Nada de preencher do zero.",
    tags: ["PDF · DOCX · texto"],
    icon: Upload,
  },
  {
    number: "02",
    title: "Cole a vaga. A IA faz a sincronização.",
    description: "Escolha o idioma e o modelo. O Gemini reescreve sua trajetória usando as palavras-chave exatas que o robô de triagem da empresa está programado para buscar.",
    tags: ["IA · idioma · template"],
    icon: Zap,
  },
  {
    number: "03",
    title: "Revise com preview ao vivo. Baixe pronto.",
    description: "Edite qualquer trecho diretamente no editor com preview em tempo real. Quando estiver certo, exporte em PDF ou PNG — pronto para enviar.",
    tags: ["preview · edição · download"],
    icon: Eye,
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
    <section id="como-funciona" className="bg-[#0A0F14] py-24 text-white border-t border-slate-900/50">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[#EAB308] font-bold tracking-[0.2em] uppercase text-sm mb-4 block">
            COMO FUNCIONA
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Do currículo genérico à vaga certa.
          </h2>
          <p className="text-slate-300 text-lg">
            Cinco minutos. Sem reescrever do zero.
          </p>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {steps.map((step) => {
            const Icon = step.icon;
            const isHighlighted = step.number === "02";

            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className={`relative flex flex-col rounded-sm p-8 transition-all duration-300 h-full ${isHighlighted
                    ? "bg-[#EAB308]/[0.03] border border-[#EAB308]/30 shadow-[0_0_40px_rgba(234,179,8,0.05)]"
                    : "bg-slate-900/40 border border-slate-800"
                  }`}
              >
                <div className="flex items-center justify-between mb-8">
                  <span className={`text-sm font-semibold tracking-widest ${isHighlighted ? "text-[#EAB308]" : "text-[#EAB308]/60"}`}>
                    {step.number}
                  </span>
                </div>

                <div className="mb-6">
                  <div className={`w-12 h-12 rounded-sm border flex items-center justify-center transition-colors duration-300 ${isHighlighted
                      ? "bg-[#EAB308]/10 border-[#EAB308]/40 text-[#EAB308]"
                      : "bg-slate-800/40 border-slate-700 text-[#EAB308]"
                    }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-4 tracking-tight leading-snug">
                  {step.title}
                </h3>

                <p className="text-slate-300 leading-relaxed text-sm flex-grow">
                  {step.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-2">
                  {step.tags.map(tag => (
                    <span
                      key={tag}
                      className={`text-xs px-4 py-1.5 rounded-full border ${isHighlighted
                          ? "border-[#EAB308]/30 text-[#EAB308] bg-[#EAB308]/5"
                          : "border-slate-800 text-slate-300 bg-slate-800/20"
                        }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
