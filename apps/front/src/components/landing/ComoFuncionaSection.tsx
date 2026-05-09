"use client";
import { motion, Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const steps = [
  {
    number: "01",
    title: "Cole a vaga",
    description: "Link ou descrição da vaga",
  },
  {
    number: "02",
    title: "Seu currículo",
    description: "PDF, DOCX ou texto atual",
  },
  {
    number: "03",
    title: "IA adapta tudo",
    description: "Otimização automática para a vaga",
    extra: "Saída em: PT · EN · ES",
  },
  {
    number: "04",
    title: "Revise a prévia",
    description: "Edição e ajustes em tempo real",
  },
  {
    number: "05",
    title: "Baixe seu PDF",
    description: "Versão final pronta para aplicar",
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
            O currículo perfeito em segundos.
          </h2>
          <p className="text-lg text-muted-foreground">
            Esqueça horas reescrevendo tudo do zero. Apenas copie, cole e
            exporte sua versão campeã.
          </p>
        </div>
        <motion.div
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-5"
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
                {step.extra && (
                  <div className="mt-6 pt-4 border-t border-border/40">
                    <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-primary/80">
                      {step.extra}
                    </p>
                  </div>
                )}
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
              href="#formulario-geracao"
              className="flex items-center gap-2"
            >
              Criar meu currículo agora <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
