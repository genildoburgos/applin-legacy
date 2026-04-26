"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CurriculosHeader from "@/components/layout/CurriculosHeader";
import Footer from "@/components/layout/Footer";

const modelos = [
  {
    id: "tech-innovator",
    name: "Tech Innovator",
    image: "/modelos/moderno_page-0001.jpg",
    badge: "Otimizado para ATS",
    isElite: false,
  },
  {
    id: "executive-gold",
    name: "Executive Gold",
    image: "/modelos/havard_page-0001.jpg",
    badge: "RECOMENDADO",
    isElite: true,
  },
  {
    id: "classic-corporate",
    name: "Classic Corporate",
    image: "/modelos/profissional_page-0001.jpg",
    badge: "Ideal para Sênior",
    isElite: false,
  },
  {
    id: "minimalist-pro",
    name: "Minimalist Pro",
    image: "/modelos/minimalista_page-0001.jpg",
    badge: "Clean & Moderno",
    isElite: false,
  },
  {
    id: "linkedin-master",
    name: "LinkedIn Master",
    image: "/modelos/linkedin_page-0001.jpg",
    badge: "Padrão LinkedIn",
    isElite: false,
  }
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
      
      <main className="flex-grow pt-24 pb-16">
        {/* Hero Section */}
        <section className="container mx-auto px-4 mb-16 text-center">
          <div className="max-w-3xl mx-auto">
            <Badge variant="outline" className="mb-4 border-brand/20 text-brand bg-brand/5 px-3 py-1">
              Templates de Elite
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground mb-6">
              Modelos que abrem <span className="text-brand">portas</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Nossos templates são validados por especialistas de recrutamento e otimizados 
              para passar em qualquer sistema ATS (Applicant Tracking System).
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-6 py-6 border-y border-border/50">
              <span className="flex items-center text-sm font-medium text-muted-foreground">
                <Check className="w-4 h-4 text-brand mr-2" strokeWidth={3} /> Layout Harvard & LinkedIn
              </span>
              <span className="flex items-center text-sm font-medium text-muted-foreground">
                <Check className="w-4 h-4 text-brand mr-2" strokeWidth={3} /> Seções 100% Modulares
              </span>
              <span className="flex items-center text-sm font-medium text-muted-foreground">
                <Check className="w-4 h-4 text-brand mr-2" strokeWidth={3} /> Otimização de Espaço
              </span>
            </div>
          </div>
        </section>

        {/* Templates Grid */}
        <section className="container mx-auto px-4">
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {modelos.map((modelo) => (
              <motion.div 
                key={modelo.id}
                variants={itemVariants}
                className={`group relative flex flex-col bg-card rounded-xl overflow-hidden transition-all duration-300 border ${
                  modelo.isElite 
                    ? 'border-brand shadow-[0_10px_30px_-10px_rgba(234,179,8,0.2)] z-10 sm:-translate-y-2' 
                    : 'border-border hover:border-brand/40 hover:shadow-lg'
                }`}
              >
                {/* Image Container */}
                <div className="relative w-full aspect-[1/1.4] overflow-hidden bg-muted">
                  <Image
                    src={modelo.image}
                    alt={`Modelo de currículo ${modelo.name}`}
                    fill
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    quality={90}
                  />
                  
                  {/* Overlay CTA on Hover */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                    <Button asChild variant="brand" className="font-bold uppercase tracking-wider translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <Link href={`/curriculos/cadastro?template=${modelo.id}`}>
                        Começar com este
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Info Bottom */}
                <div className="p-5 flex items-center justify-between gap-4 bg-card">
                  <h3 className="text-base font-bold text-foreground tracking-tight truncate">{modelo.name}</h3>
                  <Badge className={
                    modelo.isElite 
                      ? 'bg-brand text-brand-foreground hover:bg-brand' 
                      : 'bg-muted text-muted-foreground border-border hover:bg-muted'
                  }>
                    {modelo.badge}
                  </Badge>
                </div>
              </motion.div>
            ))}

            {/* Call to action card */}
            <motion.div 
              variants={itemVariants}
              className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed border-border bg-muted/30 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mb-6">
                <ArrowRight className="w-8 h-8 text-brand" />
              </div>
              <h3 className="text-xl font-bold mb-2">Seu próximo passo</h3>
              <p className="text-muted-foreground mb-6">
                Escolha um modelo e comece a construir sua carreira hoje mesmo.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link href="/curriculos/cadastro">Criar conta agora</Link>
              </Button>
            </motion.div>
          </motion.div>
        </section>

        {/* Quick FAQ/Benefits Section */}
        <section className="container mx-auto px-4 mt-24">
          <div className="bg-brand/5 rounded-2xl p-8 md:p-12 border border-brand/10">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-4">Por que usar nossos modelos?</h2>
                <p className="text-muted-foreground mb-6">
                  Diferente de geradores comuns, focamos no que realmente importa: 
                  ser lido por humanos e máquinas simultaneamente.
                </p>
                <ul className="space-y-4">
                  {[
                    "Fontes seguras e legíveis para sistemas ATS",
                    "Hierarquia visual que destaca suas conquistas",
                    "Conversão instantânea para PDF profissional",
                    "Dicas integradas de preenchimento estratégico"
                  ].map((item) => (
                    <li key={item} className="flex items-center text-sm font-medium">
                      <Check className="w-5 h-5 text-brand mr-3 flex-shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex justify-center">
                 <Button asChild variant="brand" size="lg" className="h-14 px-10 text-lg rounded-xl">
                   <Link href="/curriculos/cadastro">Quero começar grátis</Link>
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
