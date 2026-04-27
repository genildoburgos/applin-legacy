"use client";

import { motion, Variants } from "framer-motion";
import { Upload, Zap, Eye } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Cole a vaga",
    description: "Basta copiar e colar a descrição da oportunidade desejada.",
    tags: ["vaga-alvo · contexto"],
    icon: Zap,
  },
  {
    number: "02",
    title: "Envie seu currículo",
    description: "Faça upload do seu PDF, DOCX ou cole seu texto atual.",
    tags: ["PDF · DOCX · texto"],
    icon: Upload,
  },
  {
    number: "03",
    title: "Adapte em segundos",
    description: "O sistema reescreve e destaca o que mais importa para a vaga.",
    tags: ["otimização · ATS", "Idioma: PT · EN · ES"],
    icon: Zap,
  },
  {
    number: "04",
    title: "Revise a prévia",
    description: "Veja exatamente o resultado e faça ajustes em tempo real.",
    tags: ["preview · edição"],
    icon: Eye,
  },
  {
    number: "05",
    title: "Baixe seu PDF",
    description: "Seu currículo otimizado está pronto para ser enviado com confiança.",
    tags: ["PDF · pronto"],
    icon: Upload,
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
    <section id="como-funciona" className="border-t border-border py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            RÁPIDO E DIRETO
          </p>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            O currículo perfeito em segundos.
          </h2>
          <p className="text-lg text-muted-foreground">
            Esqueça horas reescrevendo tudo do zero. Apenas copie, cole e exporte sua versão campeã.
          </p>
        </div>

        <motion.div
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-5"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="relative flex w-full flex-col rounded-lg border p-8 transition-colors duration-300 border-border bg-card"
              >
                <div className="flex items-center justify-between mb-8">
                  <span className="text-sm font-semibold tracking-widest text-muted-foreground">
                    {step.number}
                  </span>
                </div>

                <div className="mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md border border-border bg-muted text-brand transition-colors duration-300">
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
                      className="rounded-full border px-4 py-1.5 text-xs border-border bg-muted text-muted-foreground"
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
