"use client";

import { motion, Variants } from "framer-motion";
import { Upload, Zap, Eye } from "lucide-react";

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
    <section id="como-funciona" className="border-t border-border py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="mb-4 block text-sm font-semibold uppercase tracking-[0.2em] text-brand">
            COMO FUNCIONA
          </span>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Do currículo genérico à vaga certa.
          </h2>
          <p className="text-lg text-muted-foreground">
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
                className={`relative flex h-full flex-col rounded-lg border p-8 transition-colors duration-300 ${isHighlighted
                    ? "border-brand/40 bg-brand/5"
                    : "border-border bg-card"
                  }`}
              >
                <div className="flex items-center justify-between mb-8">
                  <span className={`text-sm font-semibold tracking-widest ${isHighlighted ? "text-brand" : "text-muted-foreground"}`}>
                    {step.number}
                  </span>
                </div>

                <div className="mb-6">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-md border transition-colors duration-300 ${isHighlighted
                      ? "border-brand/40 bg-brand/10 text-brand"
                      : "border-border bg-muted text-brand"
                    }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <h3 className="mb-4 text-xl font-semibold leading-snug tracking-tight text-foreground">
                  {step.title}
                </h3>

                <p className="flex-grow text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-2">
                  {step.tags.map(tag => (
                    <span
                      key={tag}
                      className={`rounded-full border px-4 py-1.5 text-xs ${isHighlighted
                          ? "border-brand/40 bg-brand/10 text-brand"
                          : "border-border bg-muted text-muted-foreground"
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
