"use client";
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Envie seu currículo atual",
    description: "Use o currículo que você já tem, mesmo que esteja simples, genérico ou desatualizado.",
  },
  {
    number: "02",
    title: "Cole a descrição da vaga",
    description: "A Applin analisa requisitos, responsabilidades, habilidades e palavras-chave importantes.",
  },
  {
    number: "03",
    title: "Receba uma versão adaptada",
    description: "A IA reorganiza suas experiências, melhora a escrita e destaca o que mais combina com aquela vaga.",
  },
  {
    number: "04",
    title: "Candidate-se com mais confiança",
    description: "Baixe o currículo e aplique com uma versão feita para aquela oportunidade específica.",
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
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Como a Applin adapta seu currículo para cada vaga
          </h2>
        </div>
        <motion.div
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-12 md:mb-16"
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
                className="relative flex w-full flex-col justify-between rounded-lg border p-6 transition-colors border-border bg-card hover:border-border"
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

        <motion.div
          className="flex justify-center"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.4, delay: 0.4, ease: "easeOut" }}
        >
          <Button asChild size="lg" className="h-12 px-8 text-base font-semibold group">
            <Link href="/cadastro">
              Testar com uma vaga agora
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
