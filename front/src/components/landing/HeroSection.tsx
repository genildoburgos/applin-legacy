"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative bg-[#0A0F14] text-white pt-32 pb-0 overflow-hidden">
      {/* Elementos de fundo sutil */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#EAB308]/5 blur-[120px] rounded-full pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center">
          
          {/* Coluna da Esquerda (Persuasão) */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-start text-left pb-16 lg:pb-24"
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-6 text-slate-100">
              Seu currículo está sendo descartado por um <span className="text-[#EAB308]">ROBÔ</span> antes de chegar ao RH.
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 mb-10 leading-relaxed max-w-xl">
              O Applin usa inteligência artificial para reescrever e estruturar seu currículo — garantindo que ele passe pelos filtros ATS e chegue a um humano.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto">
              <Link href="/cadastro" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-10 py-5 bg-[#EAB308] hover:bg-[#FACC15] text-black font-bold rounded-sm uppercase tracking-widest text-sm transition-all duration-300 shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:shadow-[0_0_35px_rgba(234,179,8,0.4)]">
                  Criar Currículo Grátis
                </button>
              </Link>
              <Link href="#como-funciona" className="text-slate-400 hover:text-white font-medium text-sm transition-colors duration-300 uppercase tracking-widest flex items-center gap-2">
                Ver como funciona <span className="text-lg leading-none">↓</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.15em]">
              <span>Sem mensalidade</span>
              <span className="w-1 h-1 rounded-sm bg-slate-700" />
              <span>Sem cartão de crédito</span>
              <span className="w-1 h-1 rounded-sm bg-slate-700" />
              <span>Primeiro grátis</span>
            </div>
          </motion.div>

          {/* Coluna da Direita (Visual de Produto) */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="relative w-full aspect-[4/5] md:aspect-square lg:aspect-[4/5] flex items-center justify-center pb-16 lg:pb-0"
          >
            {/* Efeito de Aura animado */}
            <motion.div 
              animate={{ 
                rotate: 360,
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 8, repeat: Infinity, ease: "easeInOut" }
              }}
              className="absolute inset-0 w-[80%] h-[80%] m-auto bg-gradient-to-tr from-[#EAB308]/30 to-transparent blur-[80px] rounded-full pointer-events-none"
            />

            {/* Elemento Principal Flutuante (Currículo) */}
            <motion.div 
              animate={{ y: [-12, 12, -12] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 w-[85%] max-w-[400px] aspect-[1/1.4] rounded-sm border border-slate-700/50 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] bg-slate-900 overflow-hidden transform rotate-2 md:rotate-3"
            >
              <Image 
                src="/modelos/havard_page-0001.jpg" 
                alt="Executive Gold Resume" 
                fill 
                className="object-cover object-top opacity-90"
                priority
              />
              
              {/* Overlays decorativos no currículo para parecer uma interface */}
              <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-[#0A0F14]/60 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-full p-5 border-t border-slate-800 bg-[#0A0F14]/90 backdrop-blur-md rounded-b-sm">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-sm bg-[#EAB308]/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-[#EAB308]" />
                  </div>
                  <div className="flex flex-col">
                    <p className="text-[10px] font-bold text-[#EAB308] uppercase tracking-[0.2em] mb-1">Análise Concluída</p>
                    <p className="text-sm font-medium text-slate-200 leading-tight">Pronto para envio</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Badge ATS Flutuante */}
            <motion.div 
              animate={{ y: [8, -8, 8] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute top-10 right-4 md:right-0 z-20 bg-slate-900/90 backdrop-blur-md border border-slate-700/50 px-5 py-4 rounded-sm shadow-2xl flex items-center gap-4"
            >
              <CheckCircle2 className="w-6 h-6 text-[#10B981]" />
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none mb-1.5">ATS Score</span>
                <span className="text-2xl font-black text-white leading-none">98%</span>
              </div>
            </motion.div>
          </motion.div>

        </div>
      </div>

      {/* Barra de Prova Social */}
      <div className="border-t border-slate-800/80 bg-[#0A0F14]/80 py-8 relative z-10">
        <div className="max-w-7xl mx-auto px-6 md:px-8 flex flex-col md:flex-row items-center justify-center gap-12 md:gap-16">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] whitespace-nowrap">
            +1542 currículos aprovados
          </p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-14 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
            {/* Gupy */}
            <div className="relative h-6 w-20 flex-shrink-0">
              <Image src="/Empresas/logo-novo-gupy.svg" alt="Gupy" fill className="object-contain" />
            </div>
            {/* Indeed */}
            <div className="relative h-6 w-24 flex-shrink-0">
              <Image src="/Empresas/Indeed_logo.svg.png" alt="Indeed" fill className="object-contain" />
            </div>
            <span className="text-lg font-bold text-slate-500 tracking-tighter flex items-center gap-1.5">
              in <span className="font-semibold text-base text-slate-400">LinkedIn</span>
            </span>
            <span className="text-lg font-bold text-slate-500 tracking-tighter flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              <span className="text-slate-400">GitHub</span>
            </span>
            <span className="text-lg font-bold text-slate-500 tracking-tighter flex items-center gap-1.5">
              <span className="font-extrabold text-slate-400">glassdoor</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
