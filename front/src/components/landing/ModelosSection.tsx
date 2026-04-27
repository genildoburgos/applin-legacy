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
  },
  {
    id: "harvard",
    name: "Harvard",
    image: "/modelos/havard_page-0001.jpg",
    badge: "Clássico",
    isElite: false,
    plan: "CLASSIC",
  },
  {
    id: "professional",
    name: "Professional",
    image: "/modelos/profissional_page-0001.jpg",
    badge: "Clássico",
    isElite: false,
    plan: "CLASSIC",
  },
  {
    id: "modern",
    name: "Modern",
    image: "/modelos/moderno_page-0001.jpg",
    badge: "Elite",
    isElite: true,
    plan: "ELITE",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    image: "/modelos/linkedin_page-0001.jpg",
    badge: "Elite",
    isElite: true,
    plan: "ELITE",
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function ModelosSection() {
  return (
    <section id="modelos" className="bg-muted/30 py-16 md:py-24 text-foreground border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            DESIGN PROFISSIONAL
          </p>
          <h2 className="text-3xl md:text-5xl font-semibold text-foreground mb-6 tracking-tight">
            Modelos otimizados para destacar seu valor.
          </h2>
          <p className="text-muted-foreground text-lg">
            Templates limpos, organizados e conectados ao mesmo motor de renderização usado no PDF final.
          </p>
        </div>

        {/* Micro-benefits line */}
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8 mb-12 pt-8 border-t border-border">
          <span className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase flex items-center">
            <Check className="w-3 h-3 text-brand mr-2" strokeWidth={3} /> Layout Harvard/LinkedIn
          </span>
          <span className="hidden md:block text-border">•</span>
          <span className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase flex items-center">
            <Check className="w-3 h-3 text-brand mr-2" strokeWidth={3} /> Seções Modulares
          </span>
          <span className="hidden md:block text-border">•</span>
          <span className="text-muted-foreground text-[10px] font-bold tracking-wider uppercase flex items-center">
            <Check className="w-3 h-3 text-brand mr-2" strokeWidth={3} /> Otimização de Espaço
          </span>
        </div>

        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {modelos.map((modelo) => (
            <motion.div 
              key={modelo.id}
              variants={itemVariants}
              className={`group relative flex flex-col bg-card rounded-xl overflow-hidden transition-all duration-300 border ${
                modelo.isElite 
                  ? 'border-brand/40 shadow-sm' 
                  : 'border-border hover:border-brand/40'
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
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                  <Link href={`/curriculos#gerar`} passHref>
                    <button className="px-4 py-2 bg-brand hover:opacity-90 text-brand-foreground font-bold rounded-lg uppercase tracking-widest text-[10px] transition-transform duration-300 transform translate-y-4 group-hover:translate-y-0">
                      Usar este modelo
                    </button>
                  </Link>
                </div>
              </div>

              {/* Info Bottom */}
              <div className="p-4 flex flex-row items-center justify-between gap-2 border-t border-border bg-card">
                <h3 className="text-xs font-bold text-foreground tracking-tight truncate">{modelo.name}</h3>
                <span className={`px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] rounded-md whitespace-nowrap flex-shrink-0 ${
                  modelo.plan === 'ELITE' 
                    ? 'bg-brand text-brand-foreground' 
                    : modelo.plan === 'CLASSIC'
                    ? 'bg-amber-100 text-amber-700 border border-amber-200'
                    : 'bg-muted text-muted-foreground border border-border'
                }`}>
                  {modelo.badge}
                </span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Footer Button */}
        <div className="flex justify-center">
          <Link href="/curriculos/planos" passHref>
            <button className="px-8 py-4 border border-border hover:border-brand/40 text-muted-foreground hover:text-foreground rounded-lg text-sm font-bold uppercase tracking-widest transition-all duration-300 flex items-center group">
              Ver planos e modelos
              <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
