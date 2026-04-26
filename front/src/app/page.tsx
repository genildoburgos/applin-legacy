"use client";

import Link from "next/link";
import { LogoIcon } from "@/components/brand/Logo";
import { motion } from "framer-motion";
import { ArrowRight, Globe, Shield } from "lucide-react";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background font-sans selection:bg-brand selection:text-brand-foreground">
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_top_right,_rgba(234,179,8,0.12),_transparent_45%)]" />

      <RootHeader />

      <main className="relative z-10 pt-32 pb-24">
        <section className="container mx-auto mb-4 max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <h1 className="mb-8 pt-10 text-5xl font-semibold tracking-tight text-foreground md:text-7xl">
              Transforme seu currículo antigo em uma <br />
              <span className="text-brand">versão otimizada</span> para a vaga que você quer.
            </h1>
            
            <p className="mb-12 max-w-2xl text-xl font-medium leading-relaxed text-muted-foreground">
              Envie seu PDF, DOCX ou texto, cole a descrição da vaga e deixe o Applin adaptar seu currículo com IA para destacar experiências, conquistas e palavras-chave relevantes.
            </p>

            <div className="mb-14 flex flex-wrap gap-4">
              <Button asChild variant="brand" size="lg" className="h-12 rounded-lg px-8 font-semibold">
                <Link href="/curriculos" className="inline-flex items-center gap-2">
                  Adaptar meu currículo <ArrowRight size={18} />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-lg px-8 font-semibold">
                <Link href="/curriculos#como-funciona">Ver como funciona</Link>
              </Button>
            </div>
          </motion.div>
        </section>

        <section className="container mx-auto mt-24 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative flex flex-col items-center justify-between gap-10 overflow-hidden rounded-xl border border-brand/30 bg-card p-8 md:flex-row md:p-12">
            <div className="pointer-events-none absolute right-[-10%] top-[-40%] h-64 w-64 rounded-full bg-brand/15 blur-3xl" />
            
            <div className="max-w-xl relative z-10">
              <h2 className="mb-4 text-2xl font-semibold text-foreground">Do currículo genérico a uma candidatura mais direcionada.</h2>
              <p className="mb-6 font-medium leading-relaxed text-muted-foreground">
                O Applin cruza seu currículo com a descrição da vaga para reorganizar resumo, experiências e habilidades com foco em clareza, ATS e leitura por recrutadores.
              </p>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  <Globe size={14} /> Foco em Resultados
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  <Shield size={14} /> Privacidade Garantida
                </div>
              </div>
            </div>
            <div className="relative h-44 w-full md:h-52 md:w-64">
               <LogoIcon className="h-full w-full text-brand/20" />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
