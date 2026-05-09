"use client";
import { motion, Variants } from "framer-motion";
import {
  Upload,
  Eye,
  Sparkles,
  FileDown,
  Link as LinkIcon,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
const steps = [
  {
    number: "01",
    title: "Cole a vaga",
    description: "Link ou descrição da vaga",
    icon: LinkIcon,
  },
  {
    number: "02",
    title: "Seu currículo",
    description: "PDF, DOCX ou texto atual",
    icon: Upload,
  },
  {
    number: "03",
    title: "IA adapta tudo",
    description: "Otimização automática para a vaga",
    extra: "Saída em: PT · EN · ES",
    icon: Sparkles,
  },
  {
    number: "04",
    title: "Revise a prévia",
    description: "Edição e ajustes em tempo real",
    icon: Eye,
  },
  {
    number: "05",
    title: "Baixe seu PDF",
    description: "Versão final pronta para aplicar",
    icon: FileDown,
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
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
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
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="relative flex w-full flex-col rounded-xl border p-6 transition-all duration-300 border-border bg-card hover:border-brand/30"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold tracking-widest text-muted-foreground/50">
                    {step.number}
                  </span>
                </div>
                <div className="mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand/10 text-brand">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="mb-1 text-lg font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="text-sm leading-snug text-muted-foreground">
                  {step.description}
                </p>
                {step.extra && (
                  <p className="mt-4 text-[11px] font-medium uppercase tracking-wider text-brand/80">
                    {step.extra}
                  </p>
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
