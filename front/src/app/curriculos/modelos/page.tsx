"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CurriculosHeader from "@/components/layout/CurriculosHeader";
import Footer from "@/components/layout/Footer";
import FaqSection from "@/components/landing/FaqSection";

const modelos = [
  {
    id: "minimalist",
    name: "Minimalist",
    image: "/modelos/minimalista_page-0001.jpg",
    badge: "Disponível no Free",
    isElite: false,
  },
  {
    id: "harvard",
    name: "Harvard",
    image: "/modelos/havard_page-0001.jpg",
    badge: "Clássico",
    isElite: false,
  },
  {
    id: "professional",
    name: "Professional",
    image: "/modelos/profissional_page-0001.jpg",
    badge: "Corporativo",
    isElite: false,
  },
  /* 
  {
    id: "modern",
    name: "Modern",
    image: "/modelos/moderno_page-0001.jpg",
    badge: "Moderno",
    isElite: true,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    image: "/modelos/linkedin_page-0001.jpg",
    badge: "Padrão LinkedIn",
    isElite: true,
  }
  */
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
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

export default function ModelosPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <CurriculosHeader />

      <main className="flex-grow pt-24 pb-20 md:pt-32 md:pb-24">
        {/* Hero Section */}
        <section className="container mx-auto px-4 mb-16 md:mb-24 text-center">
          <div className="max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-3 border-brand/20 text-brand bg-brand/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              Modelos Profissionais
            </Badge>
            <h1 className="text-2xl md:text-4xl font-semibold tracking-tight text-foreground mb-4">
              Modelos profissionais para destacar o <span className="text-brand">conteúdo certo.</span>
            </h1>
            <p className="text-base text-muted-foreground mb-6 max-w-2xl mx-auto">
              Templates limpos e organizados para facilitar a leitura por recrutadores e sistemas ATS, com preview antes da exportação.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-4 border-y border-border/50">
              <span className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-tight">
                <Check className="w-3.5 h-3.5 text-brand mr-2" strokeWidth={3} /> Layout Harvard
              </span>
              <span className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-tight">
                <Check className="w-3.5 h-3.5 text-brand mr-2" strokeWidth={3} /> Seções 100% Modulares
              </span>
              <span className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-tight">
                <Check className="w-3.5 h-3.5 text-brand mr-2" strokeWidth={3} /> Otimização de Espaço
              </span>
            </div>
          </div>
        </section>

        {/* Templates Grid */}
        <section className="container mx-auto px-4 max-w-6xl">
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8 md:gap-10 max-w-4xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {modelos.map((modelo) => (
              <motion.div
                key={modelo.id}
                variants={itemVariants}
                className={`group relative flex flex-col bg-card rounded-xl overflow-hidden transition-all duration-300 border ${modelo.isElite
                    ? 'border-brand shadow-md z-10'
                    : 'border-border hover:border-brand/40 hover:shadow-md'
                  }`}
              >
                {/* Image Container */}
                <div className="relative w-full aspect-[1/1.3] overflow-hidden bg-muted">
                  <Image
                    src={modelo.image}
                    alt={`Modelo de currículo ${modelo.name}`}
                    fill
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    quality={90}
                  />

                  {/* Overlay CTA on Hover */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[1px]">
                    <Button asChild variant="brand" size="sm" className="font-bold uppercase tracking-wider text-[10px] h-9">
                      <Link href={`/curriculos`}>
                        Usar este
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Info Bottom */}
                <div className="p-4 flex items-center justify-between gap-3 bg-card border-t border-border/50">
                  <h3 className="text-sm font-bold text-foreground tracking-tight truncate">{modelo.name}</h3>
                  <Badge variant="secondary" className={`text-[9px] font-bold uppercase ${modelo.isElite
                      ? 'bg-brand text-brand-foreground hover:bg-brand'
                      : 'bg-muted text-muted-foreground border-border'
                    }`}>
                    {modelo.badge}
                  </Badge>
                </div>
              </motion.div>
            ))}

            {/* Call to action card */}
            <motion.div
              variants={itemVariants}
              className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-border bg-muted/20 text-center"
            >
              <div className="w-12 h-12 rounded-full bg-brand/10 flex items-center justify-center mb-4">
                <ArrowRight className="w-6 h-6 text-brand" />
              </div>
              <h3 className="text-lg font-bold mb-1">Seu próximo passo</h3>
              <p className="text-xs text-muted-foreground mb-4">
                Escolha um modelo e adapte seu currículo para uma vaga agora.
              </p>
              <Button asChild variant="outline" size="sm" className="w-full text-xs font-bold">
                <Link href="/curriculos">Adaptar currículo</Link>
              </Button>
            </motion.div>
          </motion.div>
        </section>

        <div className="py-16 md:py-24">
          <FaqSection />
        </div>

        {/* Quick FAQ/Benefits Section */}
        <section className="container mx-auto px-4 mb-12 md:mb-16 max-w-6xl">
          <div className="bg-brand/5 rounded-3xl p-8 md:p-12 border border-brand/10 shadow-sm">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-2xl font-bold mb-3">Por que usar nossos modelos?</h2>
                <p className="text-sm text-muted-foreground mb-5">
                  Diferente de geradores comuns, focamos no que realmente importa:
                  ser lido por humanos e máquinas simultaneamente.
                </p>
                <ul className="grid grid-cols-1 gap-3">
                  {[
                    "Fontes seguras e legíveis para sistemas ATS",
                    "Hierarquia visual que destaca suas conquistas",
                    "Conversão instantânea para PDF profissional",
                    "Dicas integradas de preenchimento estratégico"
                  ].map((item) => (
                    <li key={item} className="flex items-center text-xs font-semibold text-muted-foreground">
                      <Check className="w-4 h-4 text-brand mr-2.5 flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex justify-center">
                <Button asChild variant="brand" size="lg" className="h-12 px-8 text-base rounded-xl font-bold shadow-lg shadow-brand/10">
                  <Link href="/curriculos/cadastro">Começar grátis</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
