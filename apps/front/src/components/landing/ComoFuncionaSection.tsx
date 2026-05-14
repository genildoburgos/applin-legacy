"use client";
import { motion, Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useCallback } from "react";

const steps = [
  {
    number: "01",
    title: "Envie seu currículo",
    description: "Use o que você já tem, mesmo desatualizado.",
  },
  {
    number: "02",
    title: "Cole a vaga",
    description: "A IA analisa requisitos e palavras-chave.",
  },
  {
    number: "03",
    title: "Receba adaptado",
    description: "Experiências reorganizadas para aquela vaga.",
  },
  {
    number: "04",
    title: "Candidate-se",
    description: "Baixe e aplique com mais confiança.",
  },
];

const screenshots = [
  {
    src: "/images/produto/app.png",
    title: "Painel principal",
  },
  {
    src: "/images/produto/analise.png",
    title: "Análise da vaga",
  },
  {
    src: "/images/produto/gerar.png",
    title: "Configurar geração",
  },
  {
    src: "/images/produto/edicao.png",
    title: "Editar currículo",
  },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function ComoFuncionaSection() {
  const [current, setCurrent] = useState(0);

  const prev = useCallback(() => {
    setCurrent((c) => (c === 0 ? screenshots.length - 1 : c - 1));
  }, []);

  const next = useCallback(() => {
    setCurrent((c) => (c === screenshots.length - 1 ? 0 : c + 1));
  }, []);

  return (
    <section id="como-funciona" className="py-16 md:py-24">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
            Como a Applin adapta seu currículo para cada vaga
          </h2>
        </div>

        {/* Layout duas colunas */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
          {/* Coluna esquerda — Cards em grid 2x2 */}
          <motion.div
            className="grid grid-cols-2 gap-3"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            {steps.map((step) => (
              <motion.div
                key={step.number}
                variants={itemVariants}
                className="flex flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/30"
              >
                <span className="mb-2 text-2xl font-black tracking-tighter text-primary/20">
                  {step.number}
                </span>
                <h3 className="mb-1 text-sm font-semibold tracking-tight text-foreground">
                  {step.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </motion.div>

          {/* Coluna direita — Carrossel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="relative">
              {/* Imagem */}
              <div className="relative aspect-video overflow-hidden rounded-xl border border-border bg-muted shadow-lg">
                <Image
                  src={screenshots[current].src}
                  alt={screenshots[current].title}
                  fill
                  className="object-cover object-top scale-110"
                  sizes="(max-width: 768px) 100vw, 560px"
                  priority
                />
              </div>

              {/* Título + controles */}
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  {screenshots[current].title}
                </p>

                <div className="flex items-center gap-3">
                  <button
                    onClick={prev}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    aria-label="Slide anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    {screenshots.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrent(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === current
                            ? "w-4 bg-primary"
                            : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                        }`}
                        aria-label={`Ver ${screenshots[idx].title}`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={next}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    aria-label="Próximo slide"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* CTA */}
        <motion.div
          className="mt-12 flex justify-center"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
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
