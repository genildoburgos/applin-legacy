"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { Check } from "lucide-react";

const modelos = [
  {
    id: "minimalist",
    name: "Minimalist",
    image: "/modelos/minimalista_page-0001.jpg",
    badge: "Free",
    isElite: false,
    plan: "FREE",
    description: "Para candidaturas rápidas"
  },
  {
    id: "harvard",
    name: "Harvard",
    image: "/modelos/havard_page-0001.jpg",
    badge: "Clássico",
    isElite: false,
    plan: "CLASSIC",
    description: "Ideal para mundo corporativo"
  },
  {
    id: "professional",
    name: "Professional",
    image: "/modelos/profissional_page-0001.jpg",
    badge: "Clássico",
    isElite: false,
    plan: "CLASSIC",
    description: "Para profissionais experientes",
    isRecommended: true
  },
  /* 
  {
    id: "modern",
    name: "Modern",
    image: "/modelos/moderno_page-0001.jpg",
    badge: "Elite",
    isElite: true,
    plan: "ELITE",
    description: "Para vagas criativas/tech"
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    image: "/modelos/linkedin_page-0001.jpg",
    badge: "Elite",
    isElite: true,
    plan: "ELITE",
    description: "Maior aprovação em ATS"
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function ModelosSection() {
  return (
    <section id="modelos" className="bg-muted/30 py-16 md:py-24 text-foreground border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-5xl font-semibold text-foreground mb-6 tracking-tight">
            Escolha um modelo e adapte seu currículo.
          </h2>
          <p className="text-muted-foreground text-lg">
            Todos os modelos são otimizados para ATS. Escolha o estilo que melhor representa você.
          </p>
        </div>


        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {modelos.map((modelo) => (
            <motion.div
              key={modelo.id}
              variants={itemVariants}
              className={`group relative flex flex-col bg-card rounded-xl overflow-hidden transition-all duration-300 border ${modelo.isElite
                ? 'border-brand/40 shadow-sm'
                : 'border-border hover:border-brand/40'
                }`}
            >
              {/* Recomended Badge */}
              {modelo.isRecommended && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-foreground text-background text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-b-md shadow-lg z-10 w-max">
                  Mais usado
                </div>
              )}

              <Link href="/curriculos#formulario-geracao" className="relative w-full aspect-[1/1.4] overflow-hidden bg-muted block cursor-pointer">
                <Image
                  src={modelo.image}
                  alt={`Modelo de currículo ${modelo.name}`}
                  fill
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  quality={90}
                />

                {/* Overlay CTA on Hover */}
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px] z-20">
                  <span className="px-4 py-2 bg-brand text-brand-foreground font-bold rounded-lg uppercase tracking-widest text-[10px] transition-transform duration-300 transform translate-y-4 group-hover:translate-y-0 shadow-lg shadow-brand/20">
                    Usar este modelo
                  </span>
                </div>
              </Link>

              {/* Info Bottom */}
              <div className={`p-4 flex flex-col gap-2 border-t transition-colors ${modelo.isRecommended ? 'border-brand/30 bg-muted/20 group-hover:bg-muted/40' : 'border-border bg-card group-hover:bg-muted/20'}`}>
                <div className="flex flex-row items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-foreground tracking-tight truncate">{modelo.name}</h3>
                  <span className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] rounded-md whitespace-nowrap flex-shrink-0 ${modelo.plan === 'ELITE'
                    ? 'bg-brand text-brand-foreground'
                    : modelo.plan === 'CLASSIC'
                      ? 'bg-amber-100 text-amber-700 border border-amber-200'
                      : 'bg-muted text-muted-foreground border border-border'
                    }`}>
                    {modelo.badge}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground font-medium truncate">{modelo.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
