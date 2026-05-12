"use client";
import { motion, Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const steps = [
  {
    number: "01",
    title: "Envie seu currículo atual",
    description: "Use o currículo que você já tem em PDF, DOCX ou texto.",
  },
  {
    number: "02",
    title: "Cole a descrição da vaga",
    description: "O Applin analisa o que a empresa está buscando.",
  },
  {
    number: "03",
    title: "Receba uma versão adaptada",
    description: "Revise, edite e baixe seu currículo em PDF.",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function ComoFuncionaSection() {
  return (
    <section id="como-funciona" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.05em] text-text-secondary">
            RÁPIDO E DIRETO
          </p>
          <h2 className="mb-4 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Como funciona
          </h2>
          <p className="text-lg text-muted-foreground">
            Sem reescrever tudo do zero. Você envia, adapta e finaliza em poucos
            passos.
          </p>
        </div>
        <motion.div
          className="grid gap-4 md:grid-cols-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {steps.map((step) => {
            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="relative flex w-full flex-col justify-between rounded-xl border p-6 transition-all duration-300 border-border bg-card hover:border-primary/30"
              >
                <div>
                  <span className="mb-4 inline-block text-3xl font-black tracking-tighter text-primary/20">
                    {step.number}
                  </span>
                  <h3 className="mb-2 text-lg font-semibold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
        <div className="mt-16 flex justify-center">
          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 px-8 text-base"
          >
            <Link
              href="/cadastro"
              className="flex items-center gap-2"
            >
              Gerar meu currículo grátis <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
