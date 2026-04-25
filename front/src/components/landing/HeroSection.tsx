"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import SocialProofBar from "./SocialProofBar";

export default function HeroSection() {
  return (
    <section className="relative bg-[#0A0F14] text-white pt-32 pb-16 overflow-hidden">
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
              O currículo estratégico para a <span className="text-[#EAB308]">vaga que você quer.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 mb-10 leading-relaxed max-w-xl">
              Use o PDF ou DOCx que você já tem. O Applin usa IA para reestruturar e inserir as palavras-chave certas para a vaga que você quer.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto">
              <Link href="/cadastro" className="w-full sm:w-auto">
                <button className="w-full sm:w-auto px-10 py-5 bg-[#EAB308] hover:bg-[#FACC15] text-black font-bold rounded-sm uppercase tracking-widest text-sm transition-all duration-300 shadow-[0_0_20px_rgba(234,179,8,0.2)] hover:shadow-[0_0_35px_rgba(234,179,8,0.4)]">
                  Otimizar meu Currículo Agora
                </button>
              </Link>
              <Link href="#como-funciona" className="text-slate-400 hover:text-white font-medium text-sm transition-colors duration-300 uppercase tracking-widest flex items-center gap-2">
                Ver como funciona <span className="text-lg leading-none">↓</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">
              <span>POWERED BY GOOGLE GEMINI</span>
              <span className="text-[#EAB308] font-bold mx-1">•</span>
              <span>100% VALIDADO PARA ATS</span>
              <span className="text-[#EAB308] font-bold mx-1">•</span>
              <span>ESTRUTURA DE ALTO IMPACTO</span>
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
          </motion.div>

        </div>
      </div>
    </section>
  );
}
