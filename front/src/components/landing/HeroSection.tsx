"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden pb-16 pt-32">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="pointer-events-none absolute left-[-8%] top-[-12%] h-[320px] w-[320px] rounded-full bg-brand/12 blur-3xl" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-start pb-10 text-left"
          >
            <h1 className="mb-6 text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl lg:text-6xl">
              Transforme seu currículo antigo em uma <span className="text-brand">versão otimizada</span> para a vaga que você quer.
            </h1>
            
            <p className="mb-10 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl">
              Envie seu PDF, DOCX ou texto, cole a descrição da vaga e deixe o Applin reestruturar seu currículo com IA para destacar palavras-chave, experiências e conquistas relevantes.
            </p>

            <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
              <Button asChild variant="brand" size="lg" className="h-12 w-full px-8 text-sm font-semibold uppercase tracking-wide sm:w-auto">
                <Link href="/curriculos">Otimizar meu currículo agora</Link>
              </Button>
              <Link href="#como-funciona" className="flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-muted-foreground transition-colors duration-300 hover:text-foreground">
                Ver como funciona <span className="text-lg leading-none">↓</span>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              <span>POWERED BY GOOGLE GEMINI</span>
              <span className="mx-1 text-brand">•</span>
              <span>OTIMIZAÇÃO ATS</span>
              <span className="mx-1 text-brand">•</span>
              <span>PREVIEW FIEL ANTES DA EXPORTAÇÃO</span>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="relative flex aspect-[4/5] w-full items-center justify-center md:aspect-square lg:aspect-[4/5]"
          >
            <motion.div 
              animate={{ 
                rotate: 360,
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 8, repeat: Infinity, ease: "easeInOut" }
              }}
              className="pointer-events-none absolute inset-0 m-auto h-[80%] w-[80%] rounded-full bg-gradient-to-tr from-brand/25 to-transparent blur-[80px]"
            />

            <motion.div 
              animate={{ y: [-12, 12, -12] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 aspect-[1/1.4] w-[85%] max-w-[400px] rotate-2 overflow-hidden rounded-lg border border-border bg-card shadow-xl md:rotate-3"
            >
              <Image 
                src="/modelos/havard_page-0001.jpg" 
                alt="Executive Gold Resume" 
                fill 
                className="object-cover object-top opacity-90"
                priority
              />
              
              <div className="pointer-events-none absolute left-0 top-0 h-full w-full bg-gradient-to-b from-transparent to-background/80" />
              <div className="absolute bottom-0 left-0 w-full rounded-b-lg border-t border-border bg-background/90 p-5 backdrop-blur-md">
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand/15">
                    <CheckCircle2 className="h-5 w-5 text-brand" />
                  </div>
                  <div className="flex flex-col">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">Análise Concluída</p>
                    <p className="text-sm font-medium leading-tight text-foreground">Pronto para envio</p>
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
