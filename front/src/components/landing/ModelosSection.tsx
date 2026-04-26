"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { Check } from "lucide-react";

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

export default function ModelosSection() {
  return (
    <section id="modelos" className="bg-[#0A0F14] py-24 text-white border-t border-slate-900/50">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-8">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Modelos que abrem portas
          </h2>
          <p className="text-slate-300 text-lg">
            Templates validados por especialistas e otimizados para sistemas ATS.
          </p>
        </div>

        {/* Micro-benefits line */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 mb-16 pt-8 border-t border-slate-800/40">
          <span className="text-slate-400 text-xs font-medium tracking-wider uppercase flex items-center">
            <Check className="w-4 h-4 text-[#EAB308] mr-2" strokeWidth={3} /> Layout Harvard/LinkedIn
          </span>
          <span className="hidden md:block text-slate-800">•</span>
          <span className="text-slate-400 text-xs font-medium tracking-wider uppercase flex items-center">
            <Check className="w-4 h-4 text-[#EAB308] mr-2" strokeWidth={3} /> Seções Modulares
          </span>
          <span className="hidden md:block text-slate-800">•</span>
          <span className="text-slate-400 text-xs font-medium tracking-wider uppercase flex items-center">
            <Check className="w-4 h-4 text-[#EAB308] mr-2" strokeWidth={3} /> Otimização de Espaço
          </span>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {modelos.map((modelo) => (
            <motion.div 
              key={modelo.id}
              variants={itemVariants}
              className={`group relative flex flex-col bg-slate-900/30 rounded-sm overflow-hidden transition-all duration-300 ${
                modelo.isElite 
                  ? 'border-2 border-[#EAB308] shadow-[0_15px_40px_-15px_rgba(234,179,8,0.3)] z-10 md:-translate-y-2' 
                  : 'border border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Image Container */}
              <div className="relative w-full aspect-[1/1.4] overflow-hidden bg-slate-800">
                <Image
                  src={modelo.image}
                  alt={`Modelo de currículo ${modelo.name}`}
                  fill
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  quality={90}
                />
                
                {/* Overlay CTA on Hover */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                  <Link href={`/cadastro?template=${modelo.id}`} passHref>
                    <button className="px-6 py-3 bg-[#EAB308] hover:bg-[#FACC15] text-black font-bold rounded-sm uppercase tracking-widest text-xs transition-transform duration-300 transform translate-y-4 group-hover:translate-y-0">
                      Começar com este
                    </button>
                  </Link>
                </div>
              </div>

              {/* Info Bottom */}
              <div className="p-6 flex flex-row items-center justify-between gap-4 border-t border-slate-800/80 bg-[#0A0F14]/80 h-20">
                <h3 className="text-sm font-bold text-slate-200 tracking-tight leading-none truncate">{modelo.name}</h3>
                <span className={`px-2 py-1 text-[9px] font-bold uppercase tracking-[0.15em] rounded-sm whitespace-nowrap flex-shrink-0 leading-none ${
                  modelo.isElite 
                    ? 'bg-[#EAB308] text-black' 
                    : 'bg-slate-800/50 text-slate-400 border border-slate-700/50'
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
            <button className="px-8 py-4 border border-slate-800 hover:border-slate-600 text-slate-400 hover:text-white rounded-sm text-sm font-bold uppercase tracking-widest transition-all duration-300 flex items-center group">
              Ver todos os modelos de elite
              <span className="ml-2 group-hover:translate-x-1 transition-transform duration-300">→</span>
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
